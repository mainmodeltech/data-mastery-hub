/**
 * Notebook ou atelier SQL du laboratoire affiché dans le lecteur de cours (iframe d'une AUTRE origine : le notebook d'un
 * apprenant ne peut pas lire la session du site). Chargé à la demande : le premier lancement pèse lourd.
 * Le laboratoire envoie `{ type: "labo:pret" }` quand le notebook est affiché ; rien d'autre n'est échangé.
 */
import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, Loader2, Maximize2, Monitor, Play } from "lucide-react";

import { Button, Card } from "@/components/shared";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { LAB_LABEL, labKind, notebookDownloadUrl, type LabKind } from "@/lib/labo";

/** Téléphone, ou tablette tenue à la main : un notebook s'y écrit mal. Une petite fenêtre d'ordinateur passe. */
const PHONE = "(max-width: 767px), (pointer: coarse) and (max-width: 1023px)";
const SLOW_AFTER_MS = 30_000;

const TEXTS: Record<LabKind, { phone: string; intro: string; open: string; loading: string; footer: string }> = {
  notebook: {
    phone: "Le notebook",
    intro: "Le notebook s'exécute dans votre navigateur, sans rien installer. Le premier lancement télécharge quelques dizaines de Mo ; les suivants sont beaucoup plus rapides.",
    open: "Ouvrir le notebook",
    loading: "Chargement du laboratoire…",
    footer: "Enregistrez avec Ctrl + S. Pour rendre votre travail, téléchargez-le depuis le notebook : menu Fichier, puis Télécharger.",
  },
  atelier: {
    phone: "L'atelier",
    intro: "Les tables à gauche, votre requête au centre, le résultat en dessous : tout s'exécute dans votre navigateur, sans rien installer. Le premier lancement télécharge environ 15 Mo ; les suivants sont beaucoup plus rapides.",
    open: "Ouvrir l'atelier SQL",
    loading: "Chargement de l'atelier…",
    footer: "Vos requêtes sont gardées dans ce navigateur. Pour rendre votre travail : bouton « Mon travail (.sql) », puis déposez le fichier dans le travail à rendre.",
  },
};

export function NotebookPanel({ url, name, labUrl, onOpenChange }: {
  url: string; name: string; labUrl: string;
  /** Le notebook est chargé (ou ne l'est plus) : la page évite alors tout ce qui le rechargerait. */
  onOpenChange: (open: boolean) => void;
}) {
  const phone = useMediaQuery(PHONE);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const download = notebookDownloadUrl(url, labUrl);
  const kind = labKind(url, labUrl) ?? "notebook";
  const text = TEXTS[kind];

  useEffect(() => {
    onOpenChange(open);
    return () => onOpenChange(false);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open || ready) return;
    const origin = new URL(url).origin;
    const onMessage = (e: MessageEvent) => {
      // Contrôle de l'origine ET de la fenêtre qui parle
      if (e.origin !== origin || e.source !== frame.current?.contentWindow) return;
      if ((e.data as { type?: unknown } | null)?.type === "labo:pret") setReady(true);
    };
    window.addEventListener("message", onMessage);
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(timer);
    };
  }, [open, ready, url]);

  if (phone && !open) {
    return (
      <Card radius="stat" variant="sand" className="flex flex-col items-start gap-2 p-6">
        <Monitor className="h-7 w-7 text-navy" aria-hidden="true" />
        <p className="font-heading text-lg font-bold text-navy">Un ordinateur est nécessaire</p>
        <p className="text-sm text-ink-secondary">
          {text.phone} « {name} » s'utilise au clavier sur un grand écran. Ouvrez cette leçon depuis un ordinateur :
          votre travail y sera gardé dans le navigateur.
        </p>
      </Card>
    );
  }

  const links = (
    <>
      <Button asChild variant="outline" shape="rounded" size="sm">
        <a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /> Ouvrir dans un onglet</a>
      </Button>
      {download && (
        <Button asChild variant="outline" shape="rounded" size="sm">
          {/* Le laboratoire répond en pièce jointe : la page du cours ne bouge pas */}
          <a href={download} title="Le notebook de départ, sans votre travail"><Download className="h-4 w-4" /> Télécharger le notebook vierge</a>
        </Button>
      )}
    </>
  );

  if (!open) {
    return (
      <Card radius="stat" variant="sand" className="flex flex-col items-start gap-3 p-8">
        <span className="rounded-pill bg-navy px-2.5 py-0.5 text-[0.6875rem] font-extrabold uppercase text-white">{LAB_LABEL[kind]}</span>
        <p className="font-heading text-lg font-bold text-navy">{name}</p>
        <p className="text-sm text-ink-secondary">{text.intro}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="navy" shape="rounded" size="sm" onClick={() => setOpen(true)}>
            <Play className="h-4 w-4" /> {text.open}
          </Button>
          {links}
        </div>
      </Card>
    );
  }

  return (
    <div ref={box} className="flex flex-col gap-2 bg-white [&:fullscreen]:p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto rounded-pill bg-navy px-2.5 py-0.5 text-[0.6875rem] font-extrabold uppercase text-white">{LAB_LABEL[kind]}</span>
        <Button type="button" variant="outline" shape="rounded" size="sm" onClick={() => void box.current?.requestFullscreen()}>
          <Maximize2 className="h-4 w-4" /> Plein écran
        </Button>
        {links}
      </div>
      {!ready && (
        <div role="status" className="flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {text.loading}
          {slow && (
            <span className="w-full rounded-card bg-warning-bg px-4 py-3 text-warning">
              C'est plus long que prévu. Avec une connexion lente, patientez encore. Sinon, rechargez la page ou
              utilisez « Ouvrir dans un onglet ».
            </span>
          )}
        </div>
      )}
      <iframe
        ref={frame}
        src={url}
        title={name}
        sandbox="allow-scripts allow-same-origin allow-downloads allow-popups allow-forms allow-modals"
        allow="fullscreen; clipboard-write"
        className="h-[78vh] min-h-[560px] w-full flex-1 rounded-[12px] border border-[#D6CEC0] bg-white"
      />
      <p className="text-[0.8125rem] text-ink-secondary">{text.footer}</p>
    </div>
  );
}
