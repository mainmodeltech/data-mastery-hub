import { useQuery } from "@tanstack/react-query";

import { quizResultsService } from "@/services/quizResultsService";
import type { QuizBasis } from "@/types/quizResults.type";

export const QUIZ_RESULTS_KEYS = {
  all: ["admin", "quiz-results"] as const,
  learner: (sessionId: string, learnerId: string, quizId: string) => ["admin", "quiz-results", "learner", sessionId, learnerId, quizId] as const,
  session: (sessionId: string, quizId: string, basis: QuizBasis) => ["admin", "quiz-results", "session", sessionId, quizId, basis] as const,
  matrix: (sessionId: string) => ["admin", "quiz-results", "matrix", sessionId] as const,
  overview: ["admin", "quiz-results", "overview"] as const,
  quiz: (quizId: string, sessionId: string | undefined, basis: QuizBasis) => ["admin", "quiz-results", "quiz", quizId, sessionId ?? "all", basis] as const,
};

/** Résultats : ce qu'on regarde est l'état du moment, relu à chaque ouverture (un apprenant peut avoir rendu un quiz entre-temps). */
const FRESH = { staleTime: 0, refetchOnMount: "always" as const };

export function useLearnerQuizDetail(sessionId: string | undefined, learnerId: string | undefined, quizId: string | undefined) {
  return useQuery({
    queryKey: QUIZ_RESULTS_KEYS.learner(sessionId ?? "", learnerId ?? "", quizId ?? ""),
    queryFn: () => quizResultsService.learnerQuiz(sessionId as string, learnerId as string, quizId as string),
    enabled: !!sessionId && !!learnerId && !!quizId,
    ...FRESH,
  });
}

export function useSessionQuizResults(sessionId: string | undefined, quizId: string | undefined, basis: QuizBasis) {
  return useQuery({
    queryKey: QUIZ_RESULTS_KEYS.session(sessionId ?? "", quizId ?? "", basis),
    queryFn: () => quizResultsService.sessionQuiz(sessionId as string, quizId as string, basis),
    enabled: !!sessionId && !!quizId,
    ...FRESH,
  });
}

export function useQuizMatrix(sessionId: string | undefined) {
  return useQuery({
    queryKey: QUIZ_RESULTS_KEYS.matrix(sessionId ?? ""),
    queryFn: () => quizResultsService.matrix(sessionId as string),
    enabled: !!sessionId,
    ...FRESH,
  });
}

export function useQuizOverview() {
  return useQuery({ queryKey: QUIZ_RESULTS_KEYS.overview, queryFn: () => quizResultsService.overview(), ...FRESH });
}

export function useQuizAcrossSessions(quizId: string | undefined, sessionId: string | undefined, basis: QuizBasis) {
  return useQuery({
    queryKey: QUIZ_RESULTS_KEYS.quiz(quizId ?? "", sessionId, basis),
    queryFn: () => quizResultsService.quiz(quizId as string, sessionId, basis),
    enabled: !!quizId,
    ...FRESH,
  });
}
