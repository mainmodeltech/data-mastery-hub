/**
 * Onglet « Quiz » de /admin/suivi : tous les quiz des formations suivies, toutes cohortes confondues.
 * Un formateur n'y voit que ses cohortes ; l'équipe avec accès global voit tout. Un clic ouvre le détail d'un quiz.
 */
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { ErrorNotice } from "@/components/admin/AdminKit";
import { Card, Pill } from "@/components/shared";
import { useQuizOverview } from "@/hooks/useQuizResults";
import { percentLabel } from "@/lib/quizResults";
import type { QuizOverviewLine } from "@/types/quizResults.type";
import { EmptyNote } from "./shared";

function QuizLine({ quiz }: { quiz: QuizOverviewLine }) {
  const rate = quiz.learnersAttempted === 0 ? null : Math.round((quiz.learnersPassed * 100) / quiz.learnersAttempted);
  return (
    <li className="flex flex-col gap-2 border-b border-[#E7E0D4] py-3.5 last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <Link
            to={`/admin/suivi/quiz/${quiz.quizId}`}
            className="truncate text-sm font-semibold text-navy hover:text-cta focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            {quiz.title}
          </Link>
          <span className="text-xs text-ink-secondary">
            {quiz.learnersAttempted} / {quiz.enrolled} ont tenté
            {rate != null && <> · {quiz.learnersPassed} réussi{quiz.learnersPassed > 1 ? "s" : ""} ({rate} %)</>}
            {" · "}moyenne des meilleures notes {percentLabel(quiz.averageBestScore)} · seuil {quiz.passThreshold} %
          </span>
        </div>
        <div className="flex items-center gap-2">
          {quiz.questionsToWatch > 0 && (
            <Pill variant="warning">{quiz.questionsToWatch} question{quiz.questionsToWatch > 1 ? "s" : ""} à regarder</Pill>
          )}
          <Link to={`/admin/suivi/quiz/${quiz.quizId}`} className="text-sm font-semibold text-navy underline-offset-2 hover:text-cta hover:underline">
            Voir le détail
          </Link>
        </div>
      </div>
      {quiz.sessions.length > 1 && (
        <ul className="ml-0 flex flex-col gap-1 rounded-xl bg-app-bg px-4 py-2.5 text-xs text-ink-secondary" aria-label={`Par cohorte : ${quiz.title}`}>
          {quiz.sessions.map((s) => (
            <li key={s.sessionId} className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <Link to={`/admin/sessions/${s.sessionId}?onglet=quiz&quiz=${quiz.quizId}`} className="font-semibold text-navy hover:text-cta">
                  {s.sessionName ?? "Cohorte"}
                </Link>
                {s.trainerName ? ` · ${s.trainerName}` : ""}
              </span>
              <span className="font-semibold text-ink">
                {s.learnersAttempted} / {s.enrolled} ont tenté · moyenne des meilleures notes {percentLabel(s.averageBestScore)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function QuizOverview() {
  const { data, isLoading, isError } = useQuizOverview();

  if (isLoading) return <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-ink-secondary" aria-label="Chargement" />;
  if (isError || !data) return <ErrorNotice>Impossible de charger les résultats aux quiz.</ErrorNotice>;
  if (data.formations.length === 0) {
    return (
      <Card radius="stat" className="border border-[#E7E0D4] p-5 lg:p-6">
        <EmptyNote>Aucun quiz à suivre : aucune de vos cohortes n'a de quiz avec des apprenants inscrits.</EmptyNote>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-secondary">
        Pour chaque quiz : combien d'apprenants l'ont tenté et réussi, et combien de questions méritent un coup d'œil. Les chiffres couvrent toutes vos cohortes de la formation.
      </p>
      {data.formations.map((f) => (
        <Card key={f.formationId} radius="stat" className="flex flex-col gap-1 border border-[#E7E0D4] p-5 lg:p-6">
          <h2 className="font-heading text-lg font-bold text-navy">{f.formationTitle}</h2>
          <ul className="flex flex-col">
            {f.quizzes.map((q) => <QuizLine key={q.quizId} quiz={q} />)}
          </ul>
        </Card>
      ))}
    </div>
  );
}
