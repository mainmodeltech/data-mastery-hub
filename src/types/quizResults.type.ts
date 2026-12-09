/**
 * quizResults.type.ts — résultats de quiz côté équipe pédagogique (formateur, admin). Lecture seule.
 * Contrat : QuizResultsPayloads (backend). Routes (SESSIONS_VIEW ; formateur : ses sessions, admin : toutes) :
 *   GET /admin/sessions/{sid}/learners/{lid}/quizzes/{quizId}/results   -> LearnerQuizDetail
 *   GET /admin/sessions/{sid}/quizzes/{quizId}/results?basis=FIRST|ALL   -> QuizResults
 *   GET /admin/sessions/{sid}/quiz-matrix                                -> QuizMatrix
 *   GET /admin/tracking/quizzes                                          -> QuizOverview
 *   GET /admin/tracking/quizzes/{quizId}/results?sessionId=&basis=       -> QuizResults (plusieurs cohortes)
 */

export type AnswerOutcome = "CORRECT" | "WRONG" | "UNANSWERED" | "NOT_GRADED";
/** EXACT : instantané du rendu ; RECONSTRUCTED : historique relu et contrôlé ; UNAVAILABLE : banque modifiée depuis. */
export type DetailQuality = "EXACT" | "RECONSTRUCTED" | "UNAVAILABLE";
export type QuizBasis = "FIRST" | "ALL";
export type QuestionFlag = "HARD" | "EASY" | "SUSPECT";
export type MatrixStatus = "NOT_TRIED" | "FAILED" | "PASSED";

export interface AnswerItem {
  questionId: string;
  number: number;
  text: string;
  outcome: AnswerOutcome;
  chosenLabel: string | null;
  correctLabel: string | null;
  explanation: string | null;
  questionRemoved: boolean;
}

export interface AttemptDetail {
  number: number;
  submittedAt: string | null;
  durationMinutes: number | null;
  score: number | null;
  passed: boolean | null;
  correctCount: number;
  gradedCount: number;
  quality: DetailQuality;
  items: AnswerItem[];
}

export interface LearnerQuizDetail {
  quizId: string;
  title: string;
  passThreshold: number;
  maxAttempts: number | null;
  learnerId: string;
  learnerName: string;
  attempts: AttemptDetail[];
}

export interface LearnerRef { id: string; name: string }

export interface ChoiceStat {
  choiceId: string;
  label: string;
  count: number;
  correct: boolean;
  removed: boolean;
}

export interface QuestionStat {
  questionId: string;
  text: string;
  removed: boolean;
  asked: number;
  correct: number;
  wrong: number;
  unanswered: number;
  successRate: number | null;
  lowSample: boolean;
  flag: QuestionFlag | null;
  correctChanged: boolean;
  choices: ChoiceStat[];
  missedBy: LearnerRef[];
}

export interface QuizResults {
  quizId: string;
  title: string;
  passThreshold: number;
  basis: QuizBasis;
  sessionId: string | null;
  sessionName: string | null;
  enrolled: number;
  learnersAttempted: number;
  learnersPassed: number;
  averageScore: number | null;
  medianScore: number | null;
  averageAttemptsToPass: number | null;
  /** Effectifs par tranche : 0-19, 20-39, 40-59, 60-79, 80-100 */
  distribution: number[];
  questions: QuestionStat[];
  ignoredAttempts: number;
  minSample: number;
  hardBelow: number;
  easyAbove: number;
}

export interface QuizRef { id: string; title: string; passThreshold: number }
export interface MatrixCell { quizId: string; status: MatrixStatus; bestScore: number | null; attempts: number }
export interface MatrixRow { learnerId: string; name: string; cells: MatrixCell[] }
export interface QuizMatrix { quizzes: QuizRef[]; rows: MatrixRow[] }

export interface SessionQuizLine {
  sessionId: string;
  sessionName: string | null;
  trainerName: string | null;
  enrolled: number;
  learnersAttempted: number;
  learnersPassed: number;
  averageBestScore: number | null;
}

export interface QuizOverviewLine {
  quizId: string;
  title: string;
  passThreshold: number;
  enrolled: number;
  learnersAttempted: number;
  learnersPassed: number;
  averageBestScore: number | null;
  questionsToWatch: number;
  sessions: SessionQuizLine[];
}

export interface FormationQuizOverview { formationId: string; formationTitle: string; quizzes: QuizOverviewLine[] }
export interface QuizOverview { formations: FormationQuizOverview[] }
