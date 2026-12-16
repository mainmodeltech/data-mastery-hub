/**
 * Travail à rendre (TP / Exercice / Pratique) : ouverture (le délai part ici), dépôt de fichiers, rendu, historique.
 * Le serveur est seul juge ; ce composant présente et transmet. Consignes et ressources sont celles de la leçon (affichées par le lecteur).
 */
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Download, Loader2, Paperclip, Trash2, Upload } from "lucide-react";

import { Button, Card } from "@/components/shared";
import { useAssignment, useAssignmentActions } from "@/hooks/useAssignment";
import { useToast } from "@/hooks/use-toast";
import { accessMessage } from "@/lib/accessErrors";
import {
  STATUS_LABEL, allowanceLabel, canEdit, canSubmit, deadlineLabel, depositLabel, draftOf, fileProblem, kindName, submittedDeposits,
} from "@/lib/assignmentView";
import { ApiError } from "@/services/httpClient";
import type { AssignmentDeposit, AssignmentOverview } from "@/types/assignment.type";
import type { Lesson } from "@/types/course.type";

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }) : "");

function errorText(e: unknown): string {
  return accessMessage(e) ?? (e instanceof ApiError && e.message && !/^Erreur \d+$/.test(e.message) ? e.message : "Réessayez dans un instant.");
}

/** Temps restant, recalculé chaque minute. */
function Deadline({ overview }: { overview: AssignmentOverview }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  // Le délai porte sur le premier rendu : une reprise demandée n'a plus de compte à rebours
  if (overview.status === "OPENED") {
    const d = deadlineLabel(overview.dueAt, now);
    if (!d) return <p className="text-sm text-ink-secondary">Pas de date limite.</p>;
    return (
      <p className={`flex items-center gap-2 text-sm font-semibold ${d.overdue ? "text-error" : "text-navy"}`} role="status">
        {d.overdue ? <AlertTriangle className="h-4 w-4" aria-hidden /> : <Clock className="h-4 w-4" aria-hidden />}
        {d.text}
        {d.overdue && <span className="font-normal text-ink-secondary"> · vous pouvez encore rendre, il sera marqué « en retard ».</span>}
      </p>
    );
  }
  return null;
}

function DepositCard({ deposit }: { deposit: AssignmentDeposit }) {
  return (
    <div className="rounded-card border border-[#E7E0D4] p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-bold text-navy">{depositLabel(deposit.number)}</span>
        <span className="text-ink-secondary">{fmt(deposit.submittedAt)}</span>
        {deposit.late && <span className="rounded-pill bg-warning-bg px-2 py-0.5 text-xs font-semibold text-warning">En retard</span>}
      </div>
      {deposit.note && <p className="mt-2 whitespace-pre-line text-sm text-ink-secondary">{deposit.note}</p>}
      <FileList files={deposit.files} />
      {deposit.feedback.map((f) => (
        <div key={f.id} className="mt-3 rounded-lg bg-app-bg p-3 text-sm">
          <p className="font-semibold text-navy">
            {f.decision === "VALIDATED" ? "Validé" : "À reprendre"} · {f.authorName}
          </p>
          {f.message && <p className="mt-1 whitespace-pre-line text-ink-secondary">{f.message}</p>}
        </div>
      ))}
    </div>
  );
}

function FileList({ files, onRemove, busy }: { files: AssignmentDeposit["files"]; onRemove?: (id: string) => void; busy?: boolean }) {
  if (files.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-col gap-1.5">
      {files.map((f) => (
        <li key={f.id} className="flex items-center gap-2 text-sm">
          <Paperclip className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden />
          <span className="min-w-0 flex-1 truncate font-medium text-ink">{f.name}</span>
          <span className="shrink-0 text-xs text-ink-secondary">{f.sizeLabel}</span>
          <a href={f.downloadUrl} target="_blank" rel="noreferrer" className="shrink-0 p-1.5 text-navy" aria-label={`Télécharger ${f.name}`}>
            <Download className="h-4 w-4" />
          </a>
          {onRemove && (
            <button type="button" disabled={busy} onClick={() => onRemove(f.id)} className="shrink-0 p-1.5 text-error disabled:opacity-50" aria-label={`Retirer ${f.name}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function AssignmentPanel({ lesson, formationId }: { lesson: Lesson; formationId: string }) {
  const { toast } = useToast();
  const { data: overview, isLoading, error } = useAssignment(lesson.id);
  const { start, upload, removeFile, submit } = useAssignmentActions(lesson.id, formationId);
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { setNote(""); }, [lesson.id]);

  if (isLoading) return <Card radius="stat" variant="sand" className="p-8"><Loader2 className="h-5 w-5 animate-spin text-navy" aria-label="Chargement" /></Card>;
  if (error || !overview) {
    return (
      <Card radius="stat" variant="sand" className="p-6 text-sm text-error" role="alert">
        {error ? errorText(error) : "Travail indisponible."}
      </Card>
    );
  }

  const fail = (title: string) => (e: unknown) => toast({ title, description: errorText(e), variant: "destructive" });
  const draft = draftOf(overview);
  const sent = submittedDeposits(overview);
  const editable = canEdit(overview.status);
  const allowance = allowanceLabel(overview);
  const busy = upload.isPending || removeFile.isPending || submit.isPending;

  const pick = (files: FileList | null) => {
    if (!files) return;
    let already = draft?.files.length ?? 0;
    for (const file of Array.from(files)) {
      const problem = fileProblem(file, overview, already);
      if (problem) {
        toast({ title: "Fichier non ajouté", description: problem, variant: "destructive" });
        continue;
      }
      already += 1;
      upload.mutate(file, { onError: fail("Fichier non ajouté") });
    }
    if (input.current) input.current.value = "";
  };

  return (
    <Card radius="stat" variant="sand" className="flex flex-col gap-4 p-6 lg:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-heading text-lg font-bold text-navy">{kindName(overview.kind)}</span>
        <span className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${overview.required ? "bg-error-bg text-cta" : "bg-white text-ink-secondary"}`}>
          {overview.required ? "Obligatoire" : "Facultatif"}
        </span>
        <span
          className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${
            overview.status === "VALIDATED" ? "bg-success-bg text-success" : overview.status === "CHANGES_REQUESTED" ? "bg-warning-bg text-warning" : "bg-white text-navy"
          }`}
        >
          {STATUS_LABEL[overview.status]}
        </span>
      </div>

      {overview.status === "NOT_STARTED" && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-ink-secondary">
            {overview.required ? "Ce travail est à rendre pour passer au module suivant." : "Ce travail est facultatif : il ne bloque pas la suite."}{" "}
            {allowance ? `Vous aurez ${allowance} pour le rendre, à partir du moment où vous l'ouvrez.` : "Il n'a pas de date limite."}
          </p>
          <Button variant="navy" shape="rounded" size="sm" disabled={start.isPending} onClick={() => start.mutate(undefined, { onError: fail("Ouverture impossible") })}>
            {start.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Commencer le travail
          </Button>
          <p className="text-xs text-ink-secondary">Les consignes s'affichent dès l'ouverture.</p>
        </div>
      )}

      {overview.status !== "NOT_STARTED" && (
        <>
          <Deadline overview={overview} />
          {overview.startedAt && <p className="text-xs text-ink-secondary">Ouvert le {fmt(overview.startedAt)}{overview.dueAt ? ` · à rendre avant le ${fmt(overview.dueAt)}` : ""}</p>}
        </>
      )}

      {sent.map((d) => <DepositCard key={d.number} deposit={d} />)}

      {overview.status === "SUBMITTED" && (
        <p className="flex items-center gap-2 text-sm text-navy" role="status">
          <CheckCircle2 className="h-4 w-4 text-success" aria-hidden /> Votre travail est rendu. Vous serez prévenu de la correction ; en attendant, il n'est plus modifiable.
        </p>
      )}
      {overview.status === "VALIDATED" && (
        <p className="flex items-center gap-2 text-sm text-navy" role="status">
          <CheckCircle2 className="h-4 w-4 text-success" aria-hidden /> Travail validé.
        </p>
      )}
      {overview.status === "CHANGES_REQUESTED" && (
        <p className="text-sm font-semibold text-warning" role="status">Une reprise est demandée : déposez une nouvelle version ci-dessous.</p>
      )}

      {editable && (
        <div className="flex flex-col gap-3 rounded-card bg-white p-4">
          <p className="text-sm font-bold text-navy">{sent.length > 0 ? "Votre reprise" : "Votre rendu"}</p>
          <FileList files={draft?.files ?? []} onRemove={(id) => removeFile.mutate(id, { onError: fail("Retrait impossible") })} busy={busy} />
          <div>
            <input
              ref={input}
              type="file"
              multiple
              hidden
              accept={overview.acceptedExtensions.map((e) => `.${e}`).join(",")}
              onChange={(e) => pick(e.target.files)}
              aria-label="Choisir des fichiers"
            />
            <Button variant="outline" shape="rounded" size="sm" disabled={busy} onClick={() => input.current?.click()}>
              {upload.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Ajouter un fichier
            </Button>
            <p className="mt-2 text-xs text-ink-secondary">
              {overview.maxFiles} fichiers au plus, {overview.maxFileMb} Mo chacun. Types acceptés : {overview.acceptedExtensions.join(", ")}.
            </p>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-navy">
            Un mot pour le correcteur (facultatif)
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={2000}
              rows={3}
              className="rounded-lg border border-[#D6CEC0] p-3 text-sm font-normal text-ink"
            />
          </label>
          <Button
            variant="navy"
            shape="rounded"
            size="sm"
            className="self-start"
            disabled={busy || !canSubmit(overview)}
            onClick={() =>
              submit.mutate(note.trim() || null, {
                onSuccess: () => { setNote(""); toast({ title: "Travail rendu" }); },
                onError: fail("Rendu impossible"),
              })
            }
          >
            {submit.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Rendre le travail
          </Button>
          {!canSubmit(overview) && <p className="text-xs text-ink-secondary">Ajoutez au moins un fichier pour pouvoir rendre.</p>}
        </div>
      )}
    </Card>
  );
}
