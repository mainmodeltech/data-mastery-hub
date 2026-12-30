/**
 * Onglet « Travaux » : les travaux à rendre (TP, exercices, pratiques) des apprenants de la session.
 * À corriger d'abord (le plus ancien en tête), puis ce qui est déjà traité. Un clic ouvre le rendu : fichiers, mot de l'apprenant,
 * historique des reprises, et — pour qui peut corriger — la décision (valider / demander une reprise) avec un commentaire.
 * Pas de note chiffrée : une décision et un commentaire.
 */
import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

import { ErrorNotice, Field, inputClass, Pager } from "@/components/admin/AdminKit";
import { Button, Card, Pill } from "@/components/shared";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useAssignmentDetail, useAssignmentQueue, useReviewAssignment } from "@/hooks/useAssignmentReview";
import { useToast } from "@/hooks/use-toast";
import { ApiError } from "@/services/httpClient";
import {
  MAX_REVIEW_MESSAGE, QUEUE_FILTER_LABEL, STATUS_LABEL, depositLabel, filterQueue, kindName, reviewProblem, toReviewCount,
  type QueueFilter,
} from "@/lib/assignmentView";
import type { AssignmentQueueItem, ReviewDecision } from "@/types/assignment.type";
import { EmptyNote } from "./shared";
import { Segmented, type SegmentedOption } from "./Segmented";
import { formatDateTime } from "./format";
import { usePagination } from "@/hooks/usePagination";

const PILL: Record<AssignmentQueueItem["status"], "warning" | "success" | "info"> = {
  SUBMITTED: "warning",
  CHANGES_REQUESTED: "info",
  VALIDATED: "success",
};

function errorText(e: unknown, fallback: string): string {
  return e instanceof ApiError && e.message && !/^Erreur \d+$/.test(e.message) ? e.message : fallback;
}

function ReviewDialog({ sessionId, item, canReview, onClose }: {
  sessionId: string; item: AssignmentQueueItem; canReview: boolean; onClose: () => void;
}) {
  const { toast } = useToast();
  const { data, isLoading, isError } = useAssignmentDetail(sessionId, item.submissionId);
  const review = useReviewAssignment(sessionId, item.submissionId);
  const [decision, setDecision] = useState<ReviewDecision>("VALIDATED");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const current = data?.item ?? item;
  const waiting = current.status === "SUBMITTED";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = reviewProblem(decision, message);
    if (problem) return setError(problem);
    setError("");
    try {
      await review.mutateAsync({ decision, message: message.trim() || null });
      toast({ title: decision === "VALIDATED" ? "Travail validé" : "Reprise demandée", description: item.learnerName });
      onClose();
    } catch (err) {
      setError(errorText(err, "L'enregistrement a échoué."));
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !review.isPending && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">{item.lessonTitle} — {item.learnerName}</DialogTitle>
          <DialogDescription className="text-ink-secondary">
            {kindName(item.kind)} · {item.moduleTitle} · {item.required ? "obligatoire" : "facultatif"}
          </DialogDescription>
        </DialogHeader>

        {isLoading && <Loader2 className="mx-auto h-5 w-5 animate-spin text-ink-secondary" aria-label="Chargement" />}
        {isError && <ErrorNotice>Impossible de charger ce rendu.</ErrorNotice>}

        {data?.deposits.map((d) => (
          <section key={d.number} className="flex flex-col gap-2 rounded-card border border-[#E7E0D4] p-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-bold text-navy">{depositLabel(d.number)}</span>
              <span className="text-ink-secondary">{formatDateTime(d.submittedAt)}</span>
              {d.late && <Pill variant="warning">En retard</Pill>}
            </div>
            {d.note && <p className="whitespace-pre-line rounded-lg bg-app-bg p-3 text-sm text-ink-secondary">{d.note}</p>}
            {d.files.map((f) => (
              <a
                key={f.id}
                href={f.downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E0D4] px-3.5 py-2.5 text-sm hover:bg-app-bg"
              >
                <span className="flex min-w-0 items-center gap-2"><Download className="h-4 w-4 shrink-0 text-navy" aria-hidden /><span className="truncate font-medium">{f.name}</span></span>
                <span className="shrink-0 text-xs text-ink-secondary">{f.sizeLabel}</span>
              </a>
            ))}
            {d.feedback.map((f) => (
              <div key={f.id} className="rounded-lg bg-surface-sand p-3 text-sm">
                <p className="font-semibold text-navy">
                  {f.decision === "VALIDATED" ? "Validé" : "À reprendre"} · {f.authorName} ({f.authorRole}) · {formatDateTime(f.createdAt)}
                </p>
                {f.message && <p className="mt-1 whitespace-pre-line text-ink-secondary">{f.message}</p>}
              </div>
            ))}
          </section>
        ))}
        {data && <p className="text-xs text-ink-secondary">Les liens de téléchargement sont valables 15 minutes.</p>}

        {data && waiting && canReview && (
          <form onSubmit={submit} className="flex flex-col gap-4">
            {error && <ErrorNotice>{error}</ErrorNotice>}
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-semibold text-ink">Décision</legend>
              {([
                ["VALIDATED", "Valider le travail"],
                ["CHANGES_REQUESTED", "Demander une reprise"],
              ] as const).map(([value, label]) => (
                <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input type="radio" name="assignment-decision" value={value} checked={decision === value} onChange={() => setDecision(value)} className="accent-[#1A3A5B]" />
                  {label}
                </label>
              ))}
            </fieldset>
            <Field label={decision === "CHANGES_REQUESTED" ? "Ce qu'il faut corriger *" : "Commentaire pour l'apprenant"} htmlFor="assignment-review-message">
              <textarea
                id="assignment-review-message"
                rows={4}
                maxLength={MAX_REVIEW_MESSAGE}
                className={inputClass}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </Field>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" shape="rounded" disabled={review.isPending} onClick={onClose}>Annuler</Button>
              <Button type="submit" variant="navy" shape="rounded" disabled={review.isPending}>
                {review.isPending ? <Loader2 className="animate-spin" /> : "Enregistrer la décision"}
              </Button>
            </div>
          </form>
        )}
        {data && waiting && !canReview && <p className="text-sm text-ink-secondary">Vous pouvez consulter ce rendu ; la correction est réservée à l'équipe pédagogique.</p>}
        {data && !waiting && <p className="text-sm text-ink-secondary">{STATUS_LABEL[current.status]}.</p>}
      </DialogContent>
    </Dialog>
  );
}

export function AssignmentsTab({ sessionId, canReview }: { sessionId: string; canReview: boolean }) {
  const { data: items = [], isLoading, isError } = useAssignmentQueue(sessionId);
  const [filter, setFilter] = useState<QueueFilter>("TO_REVIEW");
  const [open, setOpen] = useState<AssignmentQueueItem | null>(null);

  const shown = filterQueue(items, filter);
  const paged = usePagination(shown, { resetKey: filter });
  const waiting = toReviewCount(items);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<QueueFilter>
          label="Filtrer les travaux"
          value={filter}
          onChange={setFilter}
          options={(Object.keys(QUEUE_FILTER_LABEL) as QueueFilter[]).map((v): SegmentedOption<QueueFilter> => ({
            value: v,
            label: v === "TO_REVIEW" ? `${QUEUE_FILTER_LABEL[v]} (${waiting})` : QUEUE_FILTER_LABEL[v],
          }))}
        />
      </div>

      {isLoading && <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-ink-secondary" aria-label="Chargement" />}
      {isError && <ErrorNotice>Impossible de charger les travaux de cette session.</ErrorNotice>}
      {!isLoading && !isError && shown.length === 0 && (
        <EmptyNote>
          {items.length === 0
            ? "Aucun travail n'a encore été rendu dans cette session."
            : filter === "TO_REVIEW" ? "Tout est corrigé." : "Aucun travail dans cette catégorie."}
        </EmptyNote>
      )}

      {shown.length > 0 && (
        <Card radius="stat" className="divide-y divide-[#E7E0D4] overflow-hidden border border-[#E7E0D4] p-0">
          {paged.items.map((i) => (
            <button
              key={i.submissionId}
              type="button"
              onClick={() => setOpen(i)}
              className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-app-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold text-navy">{i.learnerName}</span>
                <span className="truncate text-sm text-ink-secondary">
                  {kindName(i.kind)} · {i.lessonTitle} · {i.moduleTitle}{i.required ? "" : " · facultatif"}
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
                <span>{formatDateTime(i.submittedAt)}</span>
                {i.deposits > 1 && <span>{depositLabel(i.deposits).toLowerCase()}</span>}
                {i.late && <Pill variant="warning">En retard</Pill>}
                <Pill variant={PILL[i.status]}>{STATUS_LABEL[i.status]}</Pill>
              </span>
            </button>
          ))}
        </Card>
      )}
      {shown.length > 0 && <Pager {...paged.pager} />}

      {open && <ReviewDialog sessionId={sessionId} item={open} canReview={canReview} onClose={() => setOpen(null)} />}
    </div>
  );
}
