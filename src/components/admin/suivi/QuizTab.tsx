/**
 * Onglet « Quiz » : résultats de la cohorte à chaque quiz (tentatives rendues, taux de réussite, note moyenne).
 * Deux vues : « Par quiz » (la liste, puis le détail d'un quiz : questions les plus ratées, répartition des notes) et
 * « Par apprenant » (tableau apprenants × quiz). Le quiz ouvert et la vue sont dans l'adresse (?quiz=… ; ?vue=apprenants).
 * Sans `sessionId` (données de démonstration), seule la liste est proposée : le détail n'existe pas côté serveur.
 */
import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { ErrorNotice } from "@/components/admin/AdminKit";
import { Button, Card, Pill } from "@/components/shared";
import { useSessionQuizResults } from "@/hooks/useQuizResults";
import { attemptsPerLearner, percentOf, quizPassRate } from "@/lib/tracking";
import type { SessionTracking } from "@/types/evaluation.type";
import type { QuizBasis } from "@/types/quizResults.type";
import { QuizMatrixView } from "./QuizMatrixView";
import { QuizResultsPanel } from "./QuizResultsPanel";
import { Segmented } from "./Segmented";
import { EmptyNote } from "./shared";

function QuizDetail({ sessionId, quizId, title, onBack }: { sessionId: string; quizId: string; title: string; onBack: () => void }) {
  const [basis, setBasis] = useState<QuizBasis>("FIRST");
  const { data, isLoading, isError } = useSessionQuizResults(sessionId, quizId, basis);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" shape="rounded" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />Tous les quiz
        </Button>
        <h2 className="font-heading text-xl font-bold text-navy">{data?.title ?? title}</h2>
      </div>
      {isLoading && <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-ink-secondary" aria-label="Chargement" />}
      {isError && <ErrorNotice>Impossible de charger les résultats de ce quiz.</ErrorNotice>}
      {data && <QuizResultsPanel results={data} basis={basis} onBasisChange={setBasis} />}
    </div>
  );
}

export function QuizTab({ tracking, sessionId }: { tracking: SessionTracking; sessionId?: string }) {
  const enrolled = tracking.learners.length;
  const [params, setParams] = useSearchParams();
  const quizId = sessionId ? params.get("quiz") : null;
  const view = params.get("vue") === "apprenants" ? "apprenants" : "quiz";
  const openQuiz = tracking.quizStats.find((q) => q.lessonId === quizId) ?? null;

  const update = (change: (next: URLSearchParams) => void) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      change(next);
      return next;
    }, { replace: true });

  if (tracking.quizStats.length === 0) {
    return (
      <Card radius="stat" className="border border-[#E7E0D4] p-5 lg:p-6">
        <EmptyNote>Cette formation n'a pas de quiz.</EmptyNote>
      </Card>
    );
  }

  if (sessionId && openQuiz) {
    return (
      <QuizDetail
        sessionId={sessionId}
        quizId={openQuiz.lessonId}
        title={openQuiz.title}
        onBack={() => update((next) => next.delete("quiz"))}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
    {sessionId && (
      <Segmented
        label="Vue des résultats"
        value={view}
        onChange={(v) => update((next) => { if (v === "quiz") next.delete("vue"); else next.set("vue", v); })}
        options={[{ value: "quiz", label: "Par quiz" }, { value: "apprenants", label: "Par apprenant" }]}
      />
    )}
    {sessionId && view === "apprenants" ? <QuizMatrixView sessionId={sessionId} /> : (
    <Card radius="stat" className="flex flex-col gap-4 border border-[#E7E0D4] p-5 lg:p-6">
      <div>
        <h2 className="font-heading text-xl font-bold text-navy">Résultats aux quiz</h2>
        <p className="text-sm text-ink-secondary">Seules les tentatives rendues comptent ; la note retenue est la meilleure de chaque apprenant.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="bg-app-bg text-xs font-bold tracking-[0.8px] text-ink-secondary">
              <th scope="col" className="rounded-l-[10px] px-4 py-3">QUIZ</th>
              <th scope="col" className="px-3 py-3">ONT TENTÉ</th>
              <th scope="col" className="px-3 py-3">ONT RÉUSSI</th>
              <th scope="col" className="px-3 py-3">NOTE MOYENNE</th>
              <th scope="col" className={sessionId ? "px-3 py-3" : "rounded-r-[10px] px-3 py-3"}>TENTATIVES / APPRENANT</th>
              {sessionId && <th scope="col" className="rounded-r-[10px] px-3 py-3"><span className="sr-only">DÉTAIL</span></th>}
            </tr>
          </thead>
          <tbody>
            {tracking.quizStats.map((q) => {
              const rate = quizPassRate(q);
              const perLearner = attemptsPerLearner(q);
              const struggling = rate != null && rate < 60 && q.learnersAttempted >= 3;
              return (
                <tr key={q.lessonId} className="border-b border-[#E7E0D4] last:border-b-0">
                  <th scope="row" className="px-4 py-3.5 font-semibold text-ink">
                    {q.title}
                    <span className="block text-xs font-normal text-ink-secondary">Seuil de réussite : {q.passThreshold} %</span>
                  </th>
                  <td className="px-3 py-3.5">{q.learnersAttempted} / {enrolled} <span className="text-xs text-ink-secondary">({percentOf(q.learnersAttempted, enrolled)} %)</span></td>
                  <td className="px-3 py-3.5">
                    {rate == null ? <span className="text-ink-secondary">—</span> : (
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{q.learnersPassed} ({rate} %)</span>
                        {struggling && <Pill variant="warning">Difficile</Pill>}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3.5 font-semibold">{q.averageBestScore == null ? <span className="font-normal text-ink-secondary">—</span> : `${q.averageBestScore} %`}</td>
                  <td className="px-3 py-3.5">{perLearner == null ? <span className="text-ink-secondary">—</span> : String(perLearner).replace(".", ",")}</td>
                  {sessionId && (
                    <td className="px-3 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        shape="rounded"
                        size="sm"
                        aria-label={`Voir le détail de ${q.title}`}
                        onClick={() => update((next) => next.set("quiz", q.lessonId))}
                      >
                        Voir le détail
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
    )}
    </div>
  );
}
