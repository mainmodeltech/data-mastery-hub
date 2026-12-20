/**
 * evaluation.type.ts — Lot 6 (docs/design/README.md §3 : Quiz, Question, Choice, QuizAttempt,
 * ProjectSubmission, LiveSession + Attendance). Contrat proposé côté front pour
 * `feature/quiz-project-live` (backend) :
 *
 *   Apprenant
 *     GET    /learner/formations/{formationId}/evaluations          -> EvaluationsOverview
 *     POST   /learner/quizzes/{quizId}/attempts                     -> QuizAttemptStart
 *     POST   /learner/quiz-attempts/{attemptId}/submit              body QuizSubmission -> QuizAttemptResult
 *     POST   /learner/formations/{formationId}/project/files        multipart `file`  -> ProjectOverview
 *     DELETE /learner/formations/{formationId}/project/files/{id}   -> ProjectOverview
 *   Admin (ADMIN / TRAINER)
 *     GET    /admin/sessions/{sessionId}/tracking                   -> SessionTracking
 *     GET    /admin/sessions/{sessionId}/learners/{learnerId}/progress -> LearnerProgress
 *     PUT    /admin/sessions/{sessionId}/lives/{liveId}/attendance  body AttendanceUpdate -> SessionLive
 *
 * Règles que le backend doit garantir (le front ne les décide pas) :
 *  - les bonnes réponses ne sont JAMAIS envoyées avant la soumission (`QuizAttemptStart` n'en contient pas) ;
 *  - le score, le seuil, le nombre de tentatives et le chrono sont validés côté serveur ;
 *  - une tentative réussie marque la leçon de type QUIZ comme terminée (LessonProgress.completed),
 *    ce qui débloque le module suivant (cf. src/lib/course.ts) ;
 *  - un fichier de projet est borné en taille/extension côté serveur (stockage MinIO).
 *
 * Tant que ces endpoints n'existent pas (404/501), les services basculent sur
 * src/config/demoEvaluations.ts et l'UI affiche un bandeau « données de démonstration ».
 */

export type QuizStatus = "PASSED" | "TO_DO" | "AVAILABLE" | "LOCKED" | "FAILED";

export const QUIZ_STATUS_LABELS: Record<QuizStatus, string> = {
  PASSED: "Réussi",
  FAILED: "Tentatives épuisées",
  AVAILABLE: "À retenter",
  TO_DO: "Pas commencé",
  LOCKED: "Verrouillé",
};

export interface QuizSummary {
  id: string;
  /** Leçon QUIZ correspondante dans le programme (Lot 5) */
  lessonId: string | null;
  title: string;
  questionCount: number;
  timeLimitMinutes: number | null;
  passThreshold: number;
  /** Limite effective pour l'apprenant (limite du quiz + tentatives accordées) ; null = illimitées */
  maxAttempts: number | null;
  /** Tentatives supplémentaires accordées par l'équipe */
  extraAttempts?: number;
  attemptsUsed: number;
  bestScore: number | null;
  status: QuizStatus;
  /** Ex. « Avant ven. » quand le quiz est à rendre avant une échéance */
  dueLabel?: string | null;
  optional: boolean;
}

export interface QuizChoice {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  choices: QuizChoice[];
}

export interface QuizAttemptStart {
  attemptId: string;
  quizId: string;
  title: string;
  attemptNumber: number;
  maxAttempts: number | null;
  passThreshold: number;
  timeLimitMinutes: number | null;
  startedAt: string;
  questions: QuizQuestion[];
}

export interface QuizSubmission {
  /** questionId -> choiceId (absent = sans réponse) */
  answers: Record<string, string>;
}

export interface QuizReviewItem {
  questionId: string;
  chosenChoiceId: string | null;
  correctChoiceId: string;
  explanation?: string | null;
}

export interface QuizAttemptResult {
  attemptId: string;
  quizId: string;
  score: number;
  passed: boolean;
  correctCount: number;
  questionCount: number;
  attemptNumber: number;
  /** null = illimité */
  attemptsRemaining: number | null;
  /** Correction détaillée ; null si la formation ne l'autorise pas */
  review: QuizReviewItem[] | null;
}

export type ProjectStatus = "NOT_STARTED" | "SUBMITTED" | "CHANGES_REQUESTED" | "VALIDATED";

export interface ProjectFile {
  id: string;
  name: string;
  sizeLabel: string;
  uploadedAt: string;
}

export interface ProjectFeedback {
  id: string;
  authorName: string;
  authorRole: string;
  message: string;
  createdAt: string;
}

export interface ProjectOverview {
  status: ProjectStatus;
  brief: string;
  deadlineLabel: string | null;
  acceptedExtensions: string[];
  maxSizeMb: number;
  files: ProjectFile[];
  feedback: ProjectFeedback[];
}

export interface CertificateCondition {
  key: "LESSONS" | "QUIZZES" | "LIVES" | "PROJECT";
  label: string;
  valueLabel: string;
  percent: number;
  met: boolean;
}

export interface EvaluationsOverview {
  formationId: string;
  formationTitle: string;
  cohortLabel: string | null;
  passThreshold: number;
  quizzes: QuizSummary[];
  project: ProjectOverview | null;
  conditions: CertificateCondition[];
}

// ─── Suivi de session (admin) ────────────────────────────────────────────────

/** TO_VALIDATE : certificat prêt, en attente de validation par l'équipe (pas encore visible de l'apprenant). */
export type CertificateTrackingStatus = "READY" | "TO_VALIDATE" | "PENDING" | "AT_RISK" | "ISSUED";

/**
 * Où en est un apprenant, du point de vue de l'équipe (décidé par le serveur, seuils dans SessionTracking) :
 * WAITING = accès pas encore ouvert · NOT_STARTED = accès ouvert, aucune leçon touchée · ACTIVE / SLOWING / DROPPED = selon
 * le temps écoulé depuis le dernier signe de vie · COMPLETED = toutes les leçons terminées.
 */
export type LearnerSegment = "WAITING" | "NOT_STARTED" | "ACTIVE" | "SLOWING" | "DROPPED" | "COMPLETED";

export interface TrackedLearner {
  learnerId: string;
  name: string;
  /** Poste · entreprise */
  subtitle: string | null;
  progressPercent: number;
  quizPassed: number;
  quizTotal: number;
  project: ProjectStatus;
  certificate: CertificateTrackingStatus;
  /** Dernier signe de vie (connexion, leçon, quiz…) ; null si jamais vu */
  lastActivityAt: string | null;
  /** Première leçon touchée ; null tant que rien n'est commencé */
  startedAt: string | null;
  lessonsCompleted: number;
  lessonsTotal: number;
  /** Nombre de jours où l'apprenant est venu */
  activeDays: number;
  segment: LearnerSegment;
  /** Lives auxquels il était présent, parmi ceux dont l'appel est fait */
  livesPresent: number;
  livesTotal: number;
  /** Moyenne de ses meilleures notes aux quiz ; null sans note */
  quizAverage: number | null;
}

/** Où en est la cohorte sur une leçon. */
export interface LessonStat {
  lessonId: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  type: "VIDEO" | "RESOURCE" | "LIVE" | "QUIZ" | "ASSIGNMENT";
  learnersStarted: number;
  learnersCompleted: number;
}

/** Résultats de la cohorte à un quiz (tentatives rendues seulement). */
export interface QuizStat {
  lessonId: string;
  title: string;
  passThreshold: number;
  learnersAttempted: number;
  learnersPassed: number;
  averageBestScore: number | null;
  totalAttempts: number;
}

export interface SessionLive {
  id: string;
  title: string;
  startsAt: string | null;
  status: "DONE" | "UPCOMING";
  /** null tant que l'appel n'a pas été fait */
  presentLearnerIds: string[] | null;
}

export interface SessionTracking {
  sessionId: string;
  formationId: string | null;
  formationTitle: string;
  sessionName: string;
  deliveredBy: string;
  trainerName: string | null;
  startDate: string | null;
  endDate: string | null;
  formatLabel: string;
  statusLabel: string;
  capacity: number;
  learners: TrackedLearner[];
  lives: SessionLive[];
  lessonStats: LessonStat[];
  quizStats: QuizStat[];
  /** Seuils des segments, pour les expliquer à l'écran : « actif » sous X heures, « décroché » au-delà de Y jours */
  activeHours: number;
  slowingDays: number;
}

// ─── Parcours d'un apprenant (admin) ─────────────────────────────────────────

export type LessonProgressState = "NOT_SEEN" | "IN_PROGRESS" | "DONE";

export interface QuizAttemptItem {
  number: number;
  score: number | null;
  passed: boolean | null;
  startedAt: string | null;
  submittedAt: string | null;
  durationMinutes: number | null;
}

export interface LessonQuizProgress {
  passThreshold: number;
  /** null = illimité */
  maxAttempts: number | null;
  bestScore: number | null;
  attempts: QuizAttemptItem[];
}

export interface LessonProgressItem {
  id: string;
  title: string;
  type: LessonStat["type"];
  state: LessonProgressState;
  positionSeconds: number;
  durationSeconds: number | null;
  startedAt: string | null;
  completedAt: string | null;
  liveAt: string | null;
  /** Live seulement ; null si l'appel n'est pas fait */
  present: boolean | null;
  quiz: LessonQuizProgress | null;
}

export interface ModuleProgress {
  id: string;
  title: string;
  lessonsCompleted: number;
  lessonsTotal: number;
  lessons: LessonProgressItem[];
}

export interface LearnerProgress {
  learnerId: string;
  name: string;
  subtitle: string | null;
  accountActive: boolean;
  /** Faux tant que l'apprenant n'a pas utilisé son invitation */
  passwordSet: boolean;
  lastLoginAt: string | null;
  lastActivityAt: string | null;
  startedAt: string | null;
  accessStartsAt: string | null;
  segment: LearnerSegment;
  progressPercent: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  activeDays: number;
  /** Jours (aaaa-mm-jj) d'activité des 28 derniers jours */
  recentActiveDays: string[];
  livesPresent: number;
  livesTotal: number;
  quizAverage: number | null;
  project: ProjectStatus;
  certificate: CertificateTrackingStatus;
  conditions: CertificateCondition[];
  modules: ModuleProgress[];
}

export interface AttendanceUpdate {
  presentLearnerIds: string[];
}

// ─── Libellés ────────────────────────────────────────────────────────────────

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  NOT_STARTED: "Non rendu",
  SUBMITTED: "À corriger",
  CHANGES_REQUESTED: "Corrections demandées",
  VALIDATED: "Validé",
};

export const CERTIFICATE_STATUS_LABELS: Record<CertificateTrackingStatus, string> = {
  READY: "Prêt",
  TO_VALIDATE: "À valider",
  PENDING: "En attente",
  AT_RISK: "À risque",
  ISSUED: "Délivré",
};

export function attemptsLabel(used: number, max: number | null): string {
  return `${used} / ${max ?? "∞"}`;
}

export function quizFormatLabel(q: Pick<QuizSummary, "questionCount" | "timeLimitMinutes">): string {
  const base = `${q.questionCount} questions`;
  return q.timeLimitMinutes ? `${base} · ${q.timeLimitMinutes} min` : base;
}

export function attemptsRemaining(q: Pick<QuizSummary, "attemptsUsed" | "maxAttempts">): number | null {
  return q.maxAttempts == null ? null : Math.max(0, q.maxAttempts - q.attemptsUsed);
}
