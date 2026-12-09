/**
 * quizResultsService.ts — résultats de quiz pour l'équipe pédagogique (lecture seule).
 * Contrat : src/types/quizResults.type.ts. Pas de données de démonstration : ces routes existent côté serveur.
 */
import { httpClient } from "./httpClient";
import type { LearnerQuizDetail, QuizBasis, QuizMatrix, QuizOverview, QuizResults } from "@/types/quizResults.type";

export const quizResultsService = {
  learnerQuiz: (sessionId: string, learnerId: string, quizId: string) =>
    httpClient.get<LearnerQuizDetail>(`/admin/sessions/${sessionId}/learners/${learnerId}/quizzes/${quizId}/results`),

  sessionQuiz: (sessionId: string, quizId: string, basis: QuizBasis) =>
    httpClient.get<QuizResults>(`/admin/sessions/${sessionId}/quizzes/${quizId}/results`, { params: { basis } }),

  matrix: (sessionId: string) => httpClient.get<QuizMatrix>(`/admin/sessions/${sessionId}/quiz-matrix`),

  overview: () => httpClient.get<QuizOverview>("/admin/tracking/quizzes"),

  quiz: (quizId: string, sessionId: string | undefined, basis: QuizBasis) =>
    httpClient.get<QuizResults>(`/admin/tracking/quizzes/${quizId}/results`, { params: { sessionId, basis } }),
};
