/**
 * QuizMatrixView — apprenants × quiz d'une cohorte : qui a réussi quoi, d'un coup d'œil.
 * Chaque case écrit sa note et son état (jamais la couleur seule) ; un clic ouvre les réponses question par question.
 */
import { useState } from "react";
import { Check, Loader2, Minus, X } from "lucide-react";

import { ErrorNotice, Pager } from "@/components/admin/AdminKit";
import { Card } from "@/components/shared";
import { useQuizMatrix } from "@/hooks/useQuizResults";
import { cellTone, MATRIX_LABELS, percentLabel } from "@/lib/quizResults";
import { cn } from "@/lib/utils";
import type { MatrixCell, MatrixRow, QuizRef } from "@/types/quizResults.type";
import { QuizAnswersDialog } from "./QuizAnswersDialog";
import { EmptyNote } from "./shared";
import { usePagination } from "@/hooks/usePagination";

const TONE = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  neutral: "bg-transparent text-ink-secondary",
} as const;

function CellButton({ row, quiz, cell, onOpen }: { row: MatrixRow; quiz: QuizRef; cell: MatrixCell; onOpen: () => void }) {
  const Icon = cell.status === "PASSED" ? Check : cell.status === "FAILED" ? X : Minus;
  const text = cell.status === "NOT_TRIED" ? "—" : percentLabel(cell.bestScore);
  const label = `${row.name}, ${quiz.title} : ${MATRIX_LABELS[cell.status].toLowerCase()}${cell.bestScore != null ? `, meilleure note ${cell.bestScore} %` : ""}${cell.attempts > 0 ? `, ${cell.attempts} tentative${cell.attempts > 1 ? "s" : ""}` : ""}`;
  const base = cn("flex min-w-[5.5rem] flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-xs", TONE[cellTone(cell.status)]);
  const content = (
    <>
      <span className="flex items-center gap-1 text-sm font-bold"><Icon className="h-3.5 w-3.5" aria-hidden="true" />{text}</span>
      <span>{MATRIX_LABELS[cell.status]}</span>
    </>
  );
  if (cell.attempts === 0) return <div className={base} aria-label={label} role="img">{content}</div>;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${label}. Voir les réponses`}
      className={cn(base, "w-full hover:ring-2 hover:ring-navy/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy")}
    >
      {content}
    </button>
  );
}

export function QuizMatrixView({ sessionId }: { sessionId: string }) {
  const { data, isLoading, isError } = useQuizMatrix(sessionId);
  const [open, setOpen] = useState<{ learnerId: string; learnerName: string; quiz: QuizRef } | null>(null);

  const paged = usePagination(data?.rows ?? [], { resetKey: sessionId });

  if (isLoading) return <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-ink-secondary" aria-label="Chargement" />;
  if (isError || !data) return <ErrorNotice>Impossible de charger le tableau des résultats.</ErrorNotice>;
  if (data.quizzes.length === 0 || data.rows.length === 0) {
    return <EmptyNote>{data.quizzes.length === 0 ? "Cette formation n'a pas de quiz." : "Aucun apprenant dans cette session."}</EmptyNote>;
  }

  return (
    <Card radius="stat" className="flex flex-col gap-4 border border-[#E7E0D4] p-5 lg:p-6">
      <div>
        <h2 className="font-heading text-xl font-bold text-navy">Résultats par apprenant</h2>
        <p className="text-sm text-ink-secondary">La meilleure note de chacun à chaque quiz. Cliquez une case pour voir ses réponses question par question.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs font-bold tracking-[0.8px] text-ink-secondary">
              <th scope="col" className="sticky left-0 z-10 min-w-[10rem] bg-white px-3 py-3">APPRENANT</th>
              {data.quizzes.map((q) => (
                <th key={q.id} scope="col" className="min-w-[7rem] max-w-[10rem] px-2 py-3 text-center align-bottom" title={q.title}>
                  <span className="block truncate">{q.title}</span>
                  <span className="block font-normal normal-case tracking-normal">seuil {q.passThreshold} %</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.items.map((row) => (
              <tr key={row.learnerId} className="border-t border-[#E7E0D4]">
                <th scope="row" className="sticky left-0 z-10 bg-white px-3 py-2.5 font-semibold text-ink">{row.name}</th>
                {data.quizzes.map((q) => {
                  const cell = row.cells.find((c) => c.quizId === q.id);
                  return (
                    <td key={q.id} className="px-2 py-2 text-center">
                      {cell && <CellButton row={row} quiz={q} cell={cell} onOpen={() => setOpen({ learnerId: row.learnerId, learnerName: row.name, quiz: q })} />}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager {...paged.pager} />
      {open && (
        <QuizAnswersDialog
          sessionId={sessionId}
          learnerId={open.learnerId}
          quizId={open.quiz.id}
          learnerName={open.learnerName}
          quizTitle={open.quiz.title}
          onClose={() => setOpen(null)}
        />
      )}
    </Card>
  );
}
