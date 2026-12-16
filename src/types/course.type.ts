/**
 * course.type.ts — Lot 5 (docs/design/README.md §3 : Module, Lesson, LessonProgress,
 * Enrollment). Contrat proposé côté front pour `feature/course-content` (backend) :
 *
 *   Apprenant
 *     GET  /learner/dashboard                              -> DashboardData
 *     GET  /learner/formations/{formationId}/course        -> LearnerCourse
 *     PUT  /learner/lessons/{lessonId}/progress            body LessonProgress (sans lessonId)
 *   Admin (rôles personnel / formateur)
 *     GET  /admin/formations/{formationId}/content         -> CourseContent
 *     PUT  /admin/formations/{formationId}/content         body CourseContent (arbre complet)
 *
 * Tant que ces endpoints n'existent pas (404), src/services/courseService.ts bascule sur
 * src/config/demoCourse.ts et l'UI affiche un bandeau « données de démonstration ».
 */

export type LessonType = "VIDEO" | "RESOURCE" | "LIVE" | "QUIZ" | "ASSIGNMENT";
/** Libellé d'un travail à rendre : seul le nom change pour l'apprenant. */
export type AssignmentKind = "TP" | "EXERCICE" | "PRATIQUE";
export type AssignmentDueUnit = "HOURS" | "DAYS";
export type LessonStatus = "PUBLISHED" | "SCHEDULED" | "DRAFT";

export interface LessonResource {
  id: string;
  name: string;
  /** Extension affichée dans la pastille : PDF, XLSX, PBIX… */
  fileType: string;
  sizeLabel?: string | null;
  note?: string | null;
  url: string | null;
  /** true = débloqué seulement après réussite du quiz du module */
  lockedUntilQuiz?: boolean;
}

export interface QuizSettings {
  questionCount: number;
  passThreshold: number;
  /** null = tentatives illimitées */
  maxAttempts: number | null;
}

/** Réglages d'une leçon ASSIGNMENT (travail à rendre). */
export interface AssignmentSettings {
  kind: AssignmentKind;
  /** Délai à partir de la première ouverture par l'apprenant ; null (avec l'unité) = sans échéance */
  dueAmount: number | null;
  dueUnit: AssignmentDueUnit | null;
  /** true = à rendre pour ouvrir le module suivant ; false = facultatif, ne bloque jamais */
  required: boolean;
}

export interface Lesson {
  id: string;
  order: number;
  title: string;
  subtitle?: string | null;
  type: LessonType;
  status: LessonStatus;
  durationSeconds?: number | null;
  /** Identifiant chez l'hébergeur vidéo (HLS + URL signée) — jamais MinIO brut, cf. README §3 */
  videoProviderId?: string | null;
  videoUrl?: string | null;
  /** Lecture seule (contrat §3.D decies) : hébergeur détecté par le serveur */
  videoProvider?: "VIMEO" | "YOUTUBE" | null;
  /** Lecture seule : adresse d'iframe construite par le serveur — seule source d'un <iframe> */
  videoEmbedUrl?: string | null;
  description?: string | null;
  liveAt?: string | null;
  liveUrl?: string | null;
  quiz?: QuizSettings | null;
  /** Seulement pour le type ASSIGNMENT */
  assignment?: AssignmentSettings | null;
  /** Propositions : identifiant stable d'une leçon NOUVELLE (sans id en ligne). Ignoré par le PUT du contenu. */
  clientKey?: string;
  resources: LessonResource[];
}

export interface CourseModule {
  id: string;
  order: number;
  title: string;
  lessons: Lesson[];
}

export interface CourseSettings {
  sequentialUnlock: boolean;
  accessDuration: "12_MONTHS" | "LIFETIME";
}

export interface CertificateRules {
  lessonsCompletedPercent: number;
  quizPassPercent: number;
  livePresencePercent: number;
  finalProjectValidated: boolean;
  /** Les travaux obligatoires doivent être validés par l'équipe (pas seulement rendus) pour obtenir le certificat. */
  assignmentsValidated?: boolean;
  template: string;
}

export interface CourseContent {
  formationId: string;
  title: string;
  updatedAt: string | null;
  settings: CourseSettings;
  certificateRules: CertificateRules;
  modules: CourseModule[];
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  positionSeconds: number;
}

export interface LearnerCourse {
  content: CourseContent;
  cohortLabel: string | null;
  trainerName: string | null;
  progress: LessonProgress[];
  /**
   * Programme verrouillé : la cohorte n'a pas encore commencé. Le serveur ne livre que la structure (titres, types, durées, date des lives) ;
   * rien n'est consultable avant `opensOn`.
   */
  locked?: boolean;
  /** Date d'ouverture (AAAA-MM-JJ), présente quand `locked` est vrai. */
  opensOn?: string | null;
}

export type EnrollmentStatus = "IN_PROGRESS" | "CERTIFIED" | "UPCOMING";

export interface EnrollmentSummary {
  formationId: string;
  title: string;
  providerLabel: string;
  progressPercent: number;
  statusNote: string;
  status: EnrollmentStatus;
}

export type TodoTone = "warning" | "info";

export interface TodoItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: TodoTone;
}

export interface LiveItem {
  id: string;
  startsAt: string;
  title: string;
  timeLabel: string;
  place: string;
  joinUrl: string | null;
}

export interface ResumeInfo {
  formationId: string;
  lessonId: string;
  courseTitle: string;
  moduleIndex: number;
  moduleCount: number;
  lessonTitle: string;
  lessonLabel: string;
  durationSeconds: number;
  positionSeconds: number;
  percent: number;
}

export interface DashboardData {
  firstName: string;
  streakDays: number | null;
  stats: {
    hoursWatched: number;
    lessonsDone: number;
    lessonsTotal: number;
    averageQuizScore: number | null;
    certificates: number;
  };
  resume: ResumeInfo | null;
  courses: EnrollmentSummary[];
  todos: TodoItem[];
  certificateReady: { title: string } | null;
  lives: LiveItem[];
}

/** Réponse de service : `demo` vaut true quand l'API n'expose pas encore l'endpoint. */
export interface WithDemo<T> {
  data: T;
  demo: boolean;
}

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  VIDEO: "Vidéo",
  RESOURCE: "Ressource",
  LIVE: "Live",
  QUIZ: "Quiz",
  ASSIGNMENT: "Travail à rendre",
};

export const ASSIGNMENT_KIND_LABELS: Record<AssignmentKind, string> = {
  TP: "TP",
  EXERCICE: "Exercice",
  PRATIQUE: "Pratique",
};

export const LESSON_STATUS_LABELS: Record<LessonStatus, string> = {
  PUBLISHED: "Publié",
  SCHEDULED: "Programmé",
  DRAFT: "Brouillon",
};

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function flattenLessons(content: CourseContent): Lesson[] {
  return content.modules.flatMap((m) => m.lessons);
}
