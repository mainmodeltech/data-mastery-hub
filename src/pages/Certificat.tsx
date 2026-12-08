/**
 * Certificat.tsx — page publique de vérification (route /certificats/:publicId), cible du QR code
 * et de l'e-mail de délivrance. Aucune donnée de contact n'est affichée ; un certificat révoqué
 * l'indique clairement et n'offre plus de PDF.
 */
import { Link, useParams } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { AlertCircle, BadgeCheck, Copy, Download, Linkedin, Loader2, ShieldAlert } from "lucide-react";

import { SeoHead } from "@/components/SeoHead";
import { Logo } from "@/components/shared/Logo";
import { Button, Pill } from "@/components/shared";
import { CertificateSeal, CertificateWaves } from "@/components/certificate/CertificateArt";
import { useDownloadCertificatePdf, useVerifyCertificate } from "@/hooks/useCertificates";
import { useToast } from "@/hooks/use-toast";
import { saveBlob } from "@/lib/download";
import { certificateIntro, certificateSentenceParts, certificateSubtitle, linkedInShareUrl, kindOf } from "@/lib/certificateText";
import { ApiError } from "@/services/httpClient";

const date = (iso: string | null | undefined) => (iso ? format(new Date(iso), "d MMMM yyyy", { locale: fr }) : "—");
/** Date sans heure (AAAA-MM-JJ) : lue en heure locale, pour ne jamais afficher la veille. */
const plainDate = (iso: string) => format(parseISO(iso), "d MMMM yyyy", { locale: fr });

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center gap-8 bg-site-bg px-4 py-10">
      <SeoHead title="Vérification d'un certificat" description="Vérifiez l'authenticité d'un certificat Model Technologie." path="/certificats" noIndex />
      <Link to="/" aria-label="Model Technologie — accueil"><Logo className="h-14" /></Link>
      <div className="w-full max-w-3xl">{children}</div>
    </div>
  );
}

export default function Certificat() {
  const { publicId } = useParams<{ publicId: string }>();
  const { toast } = useToast();
  const { data: c, isLoading, error } = useVerifyCertificate(publicId);
  const pdf = useDownloadCertificatePdf();

  if (isLoading) {
    return <Frame><Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" /></Frame>;
  }

  if (error || !c) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <Frame>
        <div role="alert" className="flex items-start gap-3 rounded-card bg-error-bg px-5 py-4 text-error">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-col gap-1">
            <span className="font-bold">{notFound ? "Certificat introuvable" : "Vérification momentanément indisponible"}</span>
            <span className="text-sm">
              {notFound
                ? "Aucun certificat ne correspond à ce numéro. Vérifiez le lien ou le QR code utilisé."
                : "Réessayez dans quelques instants."}
            </span>
          </div>
        </div>
      </Frame>
    );
  }

  const revoked = c.status === "REVOKED";
  const kind = kindOf(c.kind);
  const pageUrl = typeof window === "undefined" ? "" : window.location.href;

  const download = async () => {
    try {
      saveBlob(await pdf.mutateAsync(c.publicId), `certificat-${c.publicId}.pdf`);
    } catch (err) {
      toast({
        title: err instanceof ApiError && err.status === 410 ? "Certificat révoqué" : "Téléchargement impossible",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      toast({ title: "Lien du certificat copié" });
    } catch {
      toast({ title: "Copie impossible", description: pageUrl, variant: "destructive" });
    }
  };

  return (
    <Frame>
      <article
        aria-label={`Certificat ${certificateSubtitle(kind).toLowerCase()} de ${c.recipientName}`}
        className="relative overflow-hidden rounded-callout border border-[#E7E0D4] bg-[#FAF7F2] shadow-sm"
      >
        <CertificateWaves position="top" muted={revoked} />
        <CertificateWaves position="bottom" muted={revoked} />
        <CertificateSeal muted={revoked} className="absolute right-4 top-3 w-14 sm:right-10 sm:top-5 sm:w-24" />

        <div className="relative flex flex-col items-center gap-5 px-6 pb-28 pt-24 text-center sm:px-14 sm:pb-32 sm:pt-28">
          {revoked ? (
            <Pill variant="error"><ShieldAlert className="h-4 w-4" />Certificat révoqué</Pill>
          ) : (
            <Pill variant="success"><BadgeCheck className="h-4 w-4" />Certificat authentique</Pill>
          )}

          <div className="flex flex-col items-center gap-1">
            <p className="font-heading text-4xl font-extrabold tracking-[0.12em] text-navy sm:text-5xl">CERTIFICAT</p>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.35em] text-cta sm:text-sm">{certificateSubtitle(kind)}</p>
          </div>

          <p className="text-sm text-ink-secondary">{revoked ? "Certificat précédemment décerné à" : certificateIntro(c.honors)}</p>
          <h1 className="break-words font-heading text-3xl font-extrabold leading-tight tracking-[-0.5px] text-navy sm:text-5xl">{c.recipientName}</h1>
          <span aria-hidden="true" className="h-0.5 w-16 rounded bg-cta" />

          <p className="max-w-xl text-base leading-relaxed text-ink">
            {certificateSentenceParts(c).map((part, i) => (part.strong ? <strong key={i}>{part.text}</strong> : <span key={i}>{part.text}</span>))}
          </p>

          {revoked && (
            <div role="alert" className="rounded-card bg-error-bg px-4 py-3 text-sm text-error">
              Ce certificat a été révoqué{c.revokedAt ? ` le ${date(c.revokedAt)}` : ""} et n'est plus valable.
            </div>
          )}

          {c.skills.length > 0 && (
            <ul aria-label="Compétences attestées" className="flex max-w-xl flex-wrap justify-center gap-2">
              {c.skills.map((s) => <li key={s}><Pill variant="info">{s}</Pill></li>)}
            </ul>
          )}

          <dl className="mt-2 grid w-full max-w-xl gap-x-8 gap-y-3 border-t border-[#E7E0D4] pt-5 text-left text-sm sm:grid-cols-2">
            <div className="flex flex-col gap-0.5">
              <dt className="text-ink-secondary">Délivré le</dt>
              <dd className="font-semibold text-ink">{date(c.issuedAt)}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-ink-secondary">Numéro</dt>
              <dd className="break-all font-semibold text-ink">{c.publicId}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-ink-secondary">Organisme</dt>
              <dd className="font-semibold text-ink">{c.issuer}</dd>
            </div>
            {c.signatoryName && (
              <div className="flex flex-col gap-0.5">
                <dt className="text-ink-secondary">Signataire</dt>
                <dd className="font-semibold text-ink">{c.signatoryName}{c.signatoryTitle ? `, ${c.signatoryTitle}` : ""}</dd>
              </div>
            )}
          </dl>
        </div>
      </article>

      {!revoked && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" variant="navy" shape="rounded" disabled={pdf.isPending} onClick={() => void download()}>
            {pdf.isPending ? <Loader2 className="animate-spin" /> : <><Download />Télécharger le PDF</>}
          </Button>
          <Button asChild variant="outline" shape="rounded">
            <a href={linkedInShareUrl(pageUrl)} target="_blank" rel="noopener noreferrer"><Linkedin />Partager sur LinkedIn</a>
          </Button>
          <Button type="button" variant="outline" shape="rounded" onClick={() => void copyLink()}><Copy />Copier le lien</Button>
        </div>
      )}
    </Frame>
  );
}
