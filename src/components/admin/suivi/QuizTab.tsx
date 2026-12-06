/**
 * Onglet « Quiz » : résultats de la cohorte à chaque quiz (tentatives rendues, taux de réussite, note moyenne).
 */
import { Card, Pill } from "@/components/shared";
import { attemptsPerLearner, percentOf, quizPassRate } from "@/lib/tracking";
import type { SessionTracking } from "@/types/evaluation.type";
import { EmptyNote } from "./shared";

export function QuizTab({ tracking }: { tracking: SessionTracking }) {
  const enrolled = tracking.learners.length;

  if (tracking.quizStats.length === 0) {
    return (
      <Card radius="stat" className="border border-[#E7E0D4] p-5 lg:p-6">
        <EmptyNote>Cette formation n'a pas de quiz.</EmptyNote>
      </Card>
    );
  }

  return (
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
              <th scope="col" className="rounded-r-[10px] px-3 py-3">TENTATIVES / APPRENANT</th>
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
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
