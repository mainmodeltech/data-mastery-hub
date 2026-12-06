/**
 * tracking.type.ts — suivi des apprenants sur toutes les cohortes (page /admin/suivi).
 * Contrat : GET /admin/tracking/overview et GET /admin/tracking/digest (voir docs/design/api-contract.md du backend).
 */
import type { LearnerSegment } from "./evaluation.type";

/** Une cohorte en un coup d'œil. */
export interface CohortSummary {
  sessionId: string;
  formationTitle: string;
  sessionName: string | null;
  trainerName: string | null;
  startDate: string | null;
  endDate: string | null;
  statusLabel: string;
  learners: number;
  /** Effectif par situation. */
  segments: Partial<Record<LearnerSegment, number>>;
  /** Moyenne de la progression (0 à 100). */
  averageProgress: number;
  /** Apprenants décrochés, à surveiller ou qui n'ont pas démarré. */
  toFollow: number;
  lastActivityAt: string | null;
}

export interface FollowUp {
  sessionId: string;
  formationTitle: string;
  sessionName: string | null;
  learnerId: string;
  name: string;
  segment: LearnerSegment;
  progressPercent: number;
  lastActivityAt: string | null;
}

export interface TrackingOverview {
  cohorts: CohortSummary[];
  followUps: FollowUp[];
  /** Nombre total à relancer (la liste ci-dessus est tronquée). */
  followUpsTotal: number;
  totalLearners: number;
  activeHours: number;
  slowingDays: number;
}

export interface CohortWeek {
  cohort: CohortSummary;
  seen: number;
  started: number;
  lessonsCompleted: number;
  quizAttempts: number;
  quizPassed: number;
  seenPrevious: number;
  lessonsCompletedPrevious: number;
  followUps: FollowUp[];
}

export interface TrackingDigest {
  /** Premier jour de la période (aaaa-mm-jj). */
  from: string;
  /** Dernier jour, inclus. */
  to: string;
  generatedAt: string;
  totalLearners: number;
  seen: number;
  started: number;
  lessonsCompleted: number;
  quizAttempts: number;
  quizPassed: number;
  seenPrevious: number;
  lessonsCompletedPrevious: number;
  toFollow: number;
  cohorts: CohortWeek[];
}

export type DigestExport = "pdf" | "cohortes" | "relances";
