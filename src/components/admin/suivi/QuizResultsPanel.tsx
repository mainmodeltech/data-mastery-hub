/**
 * QuizResultsPanel — les résultats d'un quiz pour une cohorte (ou plusieurs) : de quoi décider s'il faut l'ajuster.
 * De haut en bas : une phrase de synthèse, les chiffres clés, la répartition des notes, puis les questions, les plus
 * ratées d'abord. Chaque chiffre est écrit : aucune information ne repose sur la couleur seule.
 */
import { useMemo, useState } from "react";

import { Card } from "@/components/shared";
import { DISTRIBUTION_LABELS, percentLabel, questionsToWatch, quizVerdict, thresholdBucket } from "@/lib/quizResults";
import { cn } from "@/lib/utils";
import type { QuizBasis, QuizResults } from "@/types/quizResults.type";
import { QuizQuestionRow } from "./QuizQuestionRow";
import { Segmented } from "./Segmented";

function Kpi({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card radius="stat" className="flex flex-col gap-1 border border-[#E7E0D4] p-4">
      <span className="text-sm text-ink-secondary">{label}</span>
      <span className="font-heading text-2xl font-extrabold text-navy">{value}</span>
      {hint && <span className="text-xs text-ink-secondary">{hint}</span>}
    </Card>
  );
}

function Histogram({ distribution, threshold }: { distribution: number[]; threshold: number }) {
  const max = Math.max(1, ...distribution);
  const mark = thresholdBucket(threshold);
  const total = distribution.reduce((a, b) => a + b, 0);
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-sm text-ink-secondary">
        Répartition des notes ({total} note{total > 1 ? "s" : ""}). Vert : au-dessus du seuil de réussite ({threshold} %) ; bleu : la tranche qui contient le seuil, où certaines notes réussissent et d'autres non.
      </figcaption>
      <ol className="grid grid-cols-5 gap-2">
        {distribution.map((count, i) => (
          <li key={DISTRIBUTION_LABELS[i]} className="flex flex-col items-center gap-1.5">
            <span className="text-sm font-semibold text-ink">{count}</span>
            <span aria-hidden="true" className="flex h-24 w-full items-end rounded-lg bg-[#ECE6DB] px-1.5">
              <span
                className={cn("w-full rounded-t-md", i > mark ? "bg-success" : i === mark ? "bg-navy" : "bg-[#C9BFAE]")}
                style={{ height: `${(count * 100) / max}%`, minHeight: count > 0 ? "4px" : 0 }}
              />
            </span>
            <span className="text-xs text-ink-secondary">{DISTRIBUTION_LABELS[i]}</span>
            {i === mark && <span className="text-[11px] font-semibold text-navy">▲ seuil {threshold} %</span>}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function QuizResultsPanel({
  results, basis, onBasisChange,
}: { results: QuizResults; basis: QuizBasis; onBasisChange: (b: QuizBasis) => void }) {
  const [showAll, setShowAll] = useState(false);
  const watch = useMemo(() => questionsToWatch(results), [results]);
  const watchIds = useMemo(() => new Set(watch.map((q) => q.questionId)), [watch]);
  const others = useMemo(() => results.questions.filter((q) => !watchIds.has(q.questionId)), [results.questions, watchIds]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base font-semibold text-ink">{quizVerdict(results)}</p>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <Segmented
            label="Tentatives prises en compte"
            value={basis}
            onChange={onBasisChange}
            options={[{ value: "FIRST", label: "Première tentative" }, { value: "ALL", label: "Toutes les tentatives" }]}
          />
          <span className="text-xs text-ink-secondary">
            {basis === "FIRST"
              ? "Recommandé : la première tentative de chacun reflète le mieux la difficulté réelle."
              : "Chaque tentative compte : les apprenants qui réessaient pèsent davantage."}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi label="Ont tenté" value={`${results.learnersAttempted} / ${results.enrolled}`} />
        <Kpi label="Ont réussi" value={results.learnersAttempted === 0 ? "—" : `${results.learnersPassed}`} hint={`seuil ${results.passThreshold} %`} />
        <Kpi label="Note moyenne" value={percentLabel(results.averageScore)} hint={basis === "FIRST" ? "sur la première tentative" : "sur toutes les tentatives"} />
        <Kpi label="Note médiane" value={percentLabel(results.medianScore)} hint="la moitié a fait mieux" />
        <Kpi
          label="Essais pour réussir"
          value={results.averageAttemptsToPass == null ? "—" : String(results.averageAttemptsToPass).replace(".", ",")}
          hint="en moyenne, chez ceux qui ont réussi"
        />
      </div>

      {results.learnersAttempted > 0 && (
        <Card radius="stat" className="border border-[#E7E0D4] p-5">
          <Histogram distribution={results.distribution} threshold={results.passThreshold} />
        </Card>
      )}

      <Card radius="stat" className="flex flex-col gap-4 border border-[#E7E0D4] p-5 lg:p-6">
        <div>
          <h3 className="font-heading text-lg font-bold text-navy">Question par question</h3>
          <p className="text-sm text-ink-secondary">
            Dans l'ordre de la plus ratée à la mieux réussie. Une question n'est signalée qu'à partir de {results.minSample} réponses :
            « difficile » sous {results.hardBelow} % de réussite, « très facile » au-delà de {results.easyAbove} %.
            Cliquez une question pour voir qui a répondu quoi.
          </p>
        </div>

        {results.ignoredAttempts > 0 && (
          <p role="note" className="rounded-xl bg-warning-bg px-3 py-2 text-xs text-warning">
            {results.ignoredAttempts} tentative{results.ignoredAttempts > 1 ? "s" : ""} ancienne{results.ignoredAttempts > 1 ? "s" : ""} écartée{results.ignoredAttempts > 1 ? "s" : ""} du détail
            par question : le quiz a été modifié depuis, le détail serait inexact. Elles comptent bien dans les notes ci-dessus.
          </p>
        )}

        {results.questions.length === 0 && <p className="text-sm text-ink-secondary">Aucune question à afficher pour l'instant.</p>}

        {watch.length > 0 && (
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-bold tracking-[0.8px] text-warning">À REGARDER EN PREMIER ({watch.length})</h4>
            <ul className="flex flex-col gap-2">
              {watch.map((q) => <QuizQuestionRow key={q.questionId} question={q} minSample={results.minSample} sessionId={results.sessionId} />)}
            </ul>
          </div>
        )}

        {others.length > 0 && (
          <div className="flex flex-col gap-2">
            {watch.length > 0 && (
              <button
                type="button"
                aria-expanded={showAll}
                onClick={() => setShowAll((v) => !v)}
                className="w-fit text-sm font-semibold text-navy underline-offset-2 hover:text-cta hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                {showAll ? "Masquer les autres questions" : `Voir les ${others.length} autre${others.length > 1 ? "s" : ""} question${others.length > 1 ? "s" : ""}`}
              </button>
            )}
            {(showAll || watch.length === 0) && (
              <ul className="flex flex-col gap-2">
                {others.map((q) => <QuizQuestionRow key={q.questionId} question={q} minSample={results.minSample} sessionId={results.sessionId} />)}
              </ul>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
