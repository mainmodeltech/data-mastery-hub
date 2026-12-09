/**
 * QuizQuestionRow — une question d'un quiz vue par la cohorte : taux de réussite, puis, en dépliant, la phrase qui dit
 * quoi en penser, la répartition des réponses et la liste de ceux qui se sont trompés.
 */
import { useId, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";

import { Pill } from "@/components/shared";
import { FLAG_LABELS, percentLabel, questionHint } from "@/lib/quizResults";
import { cn } from "@/lib/utils";
import type { QuestionStat } from "@/types/quizResults.type";

const FLAG_TONE = { HARD: "warning", SUSPECT: "error", EASY: "info" } as const;

/** Barre horizontale pleine à `percent` %. Décorative : la valeur est toujours écrite à côté. */
function Bar({ percent, tone }: { percent: number; tone: "good" | "bad" | "plain" }) {
  const color = tone === "good" ? "bg-success" : tone === "bad" ? "bg-error" : "bg-[#C9BFAE]";
  return (
    <span aria-hidden="true" className="block h-2 w-full overflow-hidden rounded-pill bg-[#ECE6DB]">
      <span className={cn("block h-full rounded-pill", color)} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </span>
  );
}

export function QuizQuestionRow({
  question: q, minSample, sessionId, defaultOpen = false,
}: { question: QuestionStat; minSample: number; sessionId?: string | null; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const rate = q.successRate;
  const maxCount = Math.max(1, ...q.choices.map((c) => c.count));

  return (
    <li className="rounded-card border border-[#E7E0D4] bg-white">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full flex-col gap-2 rounded-card px-4 py-3.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0 flex-1 text-sm font-semibold text-ink">{q.text}</span>
          <span className="flex shrink-0 items-center gap-2">
            {q.flag && <Pill variant={FLAG_TONE[q.flag]}>{FLAG_LABELS[q.flag]}</Pill>}
            <ChevronDown className={cn("h-4 w-4 text-ink-secondary transition-transform", open && "rotate-180")} aria-hidden="true" />
          </span>
        </span>
        <span className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Bar percent={rate ?? 0} tone={rate == null ? "plain" : rate >= 50 ? "good" : "bad"} />
          <span className="text-sm text-ink">
            <span className="font-semibold">{percentLabel(rate)}</span>
            <span className="text-ink-secondary"> de réussite · {q.asked} réponse{q.asked > 1 ? "s" : ""}</span>
          </span>
        </span>
      </button>

      {open && (
        <div id={panelId} className="flex flex-col gap-4 border-t border-[#E7E0D4] px-4 py-4">
          <p className="text-sm text-ink">{questionHint(q, minSample)}</p>
          {q.removed && <p className="text-xs text-ink-secondary">Cette question a été retirée du quiz ; ses résultats passés restent affichés.</p>}
          {q.correctChanged && (
            <p className="text-xs text-warning">La bonne réponse de cette question a changé pendant la période : les chiffres mélangent deux corrigés.</p>
          )}

          {q.choices.length > 0 && (
            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-bold tracking-[0.8px] text-ink-secondary">RÉPONSES CHOISIES</h4>
              <ul className="flex flex-col gap-2">
                {q.choices.map((c) => (
                  <li key={c.choiceId} className="grid grid-cols-[minmax(0,1fr)_4rem] items-center gap-3 text-sm">
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className={cn("flex items-center gap-1.5", c.correct ? "font-semibold text-success" : "text-ink")}>
                        {c.correct && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                        <span className="min-w-0 truncate" title={c.label}>{c.label}</span>
                        {c.correct && <span className="shrink-0 text-xs font-medium">(bonne réponse)</span>}
                        {c.removed && <span className="shrink-0 text-xs text-ink-secondary">(supprimée)</span>}
                      </span>
                      <Bar percent={(c.count * 100) / maxCount} tone={c.correct ? "good" : "plain"} />
                    </span>
                    <span className="text-right font-semibold text-ink">{c.count}</span>
                  </li>
                ))}
                {q.unanswered > 0 && (
                  <li className="grid grid-cols-[minmax(0,1fr)_4rem] items-center gap-3 text-sm text-ink-secondary">
                    <span>Sans réponse</span>
                    <span className="text-right font-semibold">{q.unanswered}</span>
                  </li>
                )}
              </ul>
            </div>
          )}

          {q.missedBy.length > 0 && (
            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-bold tracking-[0.8px] text-ink-secondary">
                {q.missedBy.length} APPRENANT{q.missedBy.length > 1 ? "S" : ""} À ACCOMPAGNER
              </h4>
              <ul className="flex flex-wrap gap-1.5">
                {q.missedBy.map((l) => (
                  <li key={l.id}>
                    {sessionId ? (
                      <Link to={`/admin/sessions/${sessionId}/apprenants/${l.id}`} className="rounded-pill bg-app-bg px-3 py-1 text-xs font-semibold text-navy hover:bg-[#ECE6DB]">
                        {l.name}
                      </Link>
                    ) : (
                      <span className="rounded-pill bg-app-bg px-3 py-1 text-xs font-semibold text-ink">{l.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
