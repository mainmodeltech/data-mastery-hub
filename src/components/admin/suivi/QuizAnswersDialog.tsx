/**
 * QuizAnswersDialog — les réponses d'un apprenant à un quiz, question par question.
 *
 * Répond à « où s'est-il trompé ? » au lieu de « combien a-t-il eu ? » : pour chaque tentative, chaque question montre
 * si elle est juste, fausse ou laissée sans réponse, ce que l'apprenant a répondu et la bonne réponse. Les erreurs
 * passent en premier. Le détail d'une ancienne tentative n'est montré que s'il est fiable (voir `quality`).
 */
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, Loader2, Minus, X } from "lucide-react";

import { ErrorNotice } from "@/components/admin/AdminKit";
import { Button, Pill } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLearnerQuizDetail } from "@/hooks/useQuizResults";
import { attemptSummary, countMissed, errorsFirst, OUTCOME_LABELS, qualityNote } from "@/lib/quizResults";
import { cn } from "@/lib/utils";
import type { AnswerItem, AnswerOutcome, AttemptDetail } from "@/types/quizResults.type";
import { formatDateTime } from "./format";

const OUTCOME_STYLE: Record<AnswerOutcome, { pill: "success" | "error" | "warning" | "neutral"; Icon: typeof Check }> = {
  CORRECT: { pill: "success", Icon: Check },
  WRONG: { pill: "error", Icon: X },
  UNANSWERED: { pill: "warning", Icon: Minus },
  NOT_GRADED: { pill: "neutral", Icon: Minus },
};

function AnswerCard({ item }: { item: AnswerItem }) {
  const { pill, Icon } = OUTCOME_STYLE[item.outcome];
  return (
    <li className="flex flex-col gap-2 rounded-card border border-[#E7E0D4] bg-white p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 flex-1 font-semibold text-ink">
          <span className="mr-1.5 text-ink-secondary">{item.number}.</span>
          {item.text}
        </p>
        <Pill variant={pill}><Icon className="h-3 w-3" aria-hidden="true" />{OUTCOME_LABELS[item.outcome]}</Pill>
      </div>
      {item.outcome !== "NOT_GRADED" && (
        <dl className="grid gap-1 text-sm sm:grid-cols-[10rem_1fr]">
          <dt className="text-ink-secondary">Réponse donnée</dt>
          <dd className={cn("font-medium", item.outcome === "WRONG" ? "text-error" : "text-ink")}>
            {item.chosenLabel ?? <span className="text-ink-secondary">Aucune</span>}
          </dd>
          {item.outcome !== "CORRECT" && (
            <>
              <dt className="text-ink-secondary">Bonne réponse</dt>
              <dd className="font-medium text-success">{item.correctLabel ?? <span className="text-ink-secondary">Non définie</span>}</dd>
            </>
          )}
        </dl>
      )}
      {item.explanation && (
        <p className="rounded-xl bg-app-bg px-3 py-2 text-xs text-ink-secondary"><span className="font-semibold text-ink">Explication : </span>{item.explanation}</p>
      )}
      {item.outcome === "NOT_GRADED" && (
        <p className="text-xs text-ink-secondary">Cette question n'était plus dans la banque quand le quiz a été rendu : elle n'a pas compté dans la note.</p>
      )}
      {item.questionRemoved && item.outcome !== "NOT_GRADED" && (
        <p className="text-xs text-ink-secondary">Cette question a été retirée du quiz depuis.</p>
      )}
    </li>
  );
}

function AttemptView({ attempt, passThreshold }: { attempt: AttemptDetail; passThreshold: number }) {
  const [onlyErrors, setOnlyErrors] = useState(false);
  const note = qualityNote(attempt.quality);
  const missed = countMissed(attempt.items);
  const items = useMemo(() => {
    const sorted = errorsFirst(attempt.items);
    return onlyErrors ? sorted.filter((i) => i.outcome === "WRONG" || i.outcome === "UNANSWERED") : sorted;
  }, [attempt.items, onlyErrors]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {attempt.passed != null && (
          <Pill variant={attempt.passed ? "success" : "warning"}>{attempt.passed ? "Réussie" : "Pas réussie"}</Pill>
        )}
        <span className="text-sm font-semibold text-ink">{attempt.score == null ? "—" : `${attempt.score} %`}</span>
        <span className="text-sm text-ink-secondary">
          {attempt.quality !== "UNAVAILABLE" && <>{attemptSummary(attempt.correctCount, attempt.gradedCount)} · </>}
          seuil {passThreshold} %
          {attempt.submittedAt ? ` · rendue le ${formatDateTime(attempt.submittedAt)}` : ""}
          {attempt.durationMinutes != null ? ` · ${attempt.durationMinutes} min` : ""}
        </span>
      </div>

      {note && (
        <p role="note" className={cn("flex items-start gap-2 rounded-xl px-3 py-2 text-xs", attempt.quality === "UNAVAILABLE" ? "bg-warning-bg text-warning" : "bg-app-bg text-ink-secondary")}>
          {attempt.quality === "UNAVAILABLE" && <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          {note}
        </p>
      )}

      {attempt.items.length > 0 && (
        <>
          {missed > 0 && (
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={onlyErrors} onChange={(e) => setOnlyErrors(e.target.checked)} className="h-4 w-4 accent-navy" />
              Voir seulement les erreurs ({missed})
            </label>
          )}
          <ul className="flex flex-col gap-2.5" aria-label="Questions de la tentative">
            {items.map((i) => <AnswerCard key={i.questionId} item={i} />)}
          </ul>
        </>
      )}
    </div>
  );
}

export function QuizAnswersDialog({
  sessionId, learnerId, quizId, learnerName, quizTitle, onClose,
}: { sessionId: string; learnerId: string; quizId: string; learnerName?: string; quizTitle?: string; onClose: () => void }) {
  const { data, isLoading, isError } = useLearnerQuizDetail(sessionId, learnerId, quizId);
  const [picked, setPicked] = useState<number | null>(null);

  // Par défaut : la dernière tentative (celle qui décide du résultat actuel)
  const attempts = data?.attempts ?? [];
  const current = picked ?? attempts[attempts.length - 1]?.number ?? null;
  useEffect(() => setPicked(null), [learnerId, quizId]);
  const shown = attempts.find((a) => a.number === current) ?? null;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">{data?.title ?? quizTitle ?? "Quiz"}</DialogTitle>
          <DialogDescription className="text-ink-secondary">
            Réponses de {data?.learnerName ?? learnerName ?? "l'apprenant"}, question par question. Les erreurs sont en premier.
          </DialogDescription>
        </DialogHeader>

        {isLoading && <Loader2 className="mx-auto h-5 w-5 animate-spin text-ink-secondary" aria-label="Chargement" />}
        {isError && <ErrorNotice>Impossible de charger les réponses de cet apprenant.</ErrorNotice>}
        {data && attempts.length === 0 && <p className="text-sm text-ink-secondary">Cet apprenant n'a encore rendu aucune tentative à ce quiz.</p>}

        {data && attempts.length > 0 && (
          <div className="flex flex-col gap-4">
            {attempts.length > 1 && (
              <div role="tablist" aria-label="Tentatives" className="flex flex-wrap gap-1.5">
                {attempts.map((a) => (
                  <button
                    key={a.number}
                    type="button"
                    role="tab"
                    aria-selected={a.number === current}
                    onClick={() => setPicked(a.number)}
                    className={cn(
                      "rounded-pill border px-3.5 py-1.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                      a.number === current ? "border-navy bg-navy text-white" : "border-[#E7E0D4] bg-white text-ink-secondary hover:text-ink",
                    )}
                  >
                    Tentative {a.number}{a.score != null ? ` · ${a.score} %` : ""}
                  </button>
                ))}
              </div>
            )}
            {shown && <AttemptView key={shown.number} attempt={shown} passThreshold={data.passThreshold} />}
          </div>
        )}

        <div className="flex justify-end"><Button type="button" variant="outline" shape="rounded" onClick={onClose}>Fermer</Button></div>
      </DialogContent>
    </Dialog>
  );
}
