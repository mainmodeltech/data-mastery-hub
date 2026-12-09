/**
 * AdminQuizResults.tsx — les résultats d'un quiz sur une ou plusieurs cohortes.
 * Route : /admin/suivi/quiz/:quizId  (cohorte et base dans l'adresse : ?session=<id>&base=ALL)
 *
 * Pour décider s'il faut ajuster un quiz : moyenne, répartition des notes, questions les plus ratées. Le formateur n'y voit
 * que ses cohortes ; l'équipe avec accès global voit toutes celles de la formation (le serveur applique cette limite).
 */
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { ErrorNotice, errorMessage } from "@/components/admin/AdminKit";
import { QuizResultsPanel } from "@/components/admin/suivi/QuizResultsPanel";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuizAcrossSessions, useQuizOverview } from "@/hooks/useQuizResults";
import type { QuizBasis } from "@/types/quizResults.type";

const ALL = "all";

export default function AdminQuizResults() {
  const { quizId } = useParams<{ quizId: string }>();
  const [params, setParams] = useSearchParams();
  const sessionId = params.get("session") ?? undefined;
  const basis: QuizBasis = params.get("base") === "ALL" ? "ALL" : "FIRST";

  const { data, isLoading, isError, error } = useQuizAcrossSessions(quizId, sessionId, basis);
  // Les cohortes proposées viennent de la vue d'ensemble, déjà limitée à celles que l'appelant suit
  const { data: overview } = useQuizOverview();
  const line = overview?.formations.flatMap((f) => f.quizzes).find((q) => q.quizId === quizId);
  const sessions = line?.sessions ?? [];

  const update = (change: (next: URLSearchParams) => void) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      change(next);
      return next;
    }, { replace: true });

  return (
    <AdminLayout title={data?.title ?? "Résultats d'un quiz"} description="Suivi des apprenants / Quiz">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/admin/suivi?onglet=quiz" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-navy hover:text-cta">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />Retour aux quiz
          </Link>
          {sessions.length > 1 && (
            <label className="flex items-center gap-2 text-sm text-ink-secondary">
              Cohorte
              <Select
                value={sessionId ?? ALL}
                onValueChange={(v) => update((next) => { if (v === ALL) next.delete("session"); else next.set("session", v); })}
              >
                <SelectTrigger className="min-w-[14rem]" aria-label="Cohorte"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Toutes mes cohortes</SelectItem>
                  {sessions.map((s) => <SelectItem key={s.sessionId} value={s.sessionId}>{s.sessionName ?? "Cohorte"}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
          )}
        </div>

        {isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" aria-label="Chargement" />}
        {isError && <ErrorNotice>{errorMessage(error, "Impossible de charger les résultats de ce quiz.")}</ErrorNotice>}
        {data && (
          <QuizResultsPanel
            results={data}
            basis={basis}
            onBasisChange={(b) => update((next) => { if (b === "FIRST") next.delete("base"); else next.set("base", b); })}
          />
        )}
      </div>
    </AdminLayout>
  );
}
