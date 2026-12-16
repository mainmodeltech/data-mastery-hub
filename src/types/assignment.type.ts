/**
 * Travaux à rendre, côté apprenant (contrat : AssignmentPayloads côté serveur).
 * Jamais de clé de stockage : les fichiers se téléchargent par un lien signé de 15 minutes.
 */
import type { AssignmentDueUnit, AssignmentKind } from "./course.type";

/** « NOT_STARTED » tant que l'apprenant n'a pas ouvert le travail. */
export type AssignmentStatus = "NOT_STARTED" | "OPENED" | "SUBMITTED" | "CHANGES_REQUESTED" | "VALIDATED";

export interface AssignmentFile {
  id: string;
  name: string;
  sizeLabel: string;
  uploadedAt: string;
  downloadUrl: string;
}

/** Retour du correcteur (lot T3) : décision + commentaire, sans note. */
export interface AssignmentFeedback {
  id: string;
  authorName: string;
  authorRole: string;
  decision: "VALIDATED" | "CHANGES_REQUESTED";
  message: string | null;
  createdAt: string;
}

/** Un dépôt : le 1er rendu, puis chaque reprise. `submittedAt` nul = brouillon en cours. */
export interface AssignmentDeposit {
  number: number;
  submittedAt: string | null;
  late: boolean;
  note: string | null;
  files: AssignmentFile[];
  feedback: AssignmentFeedback[];
}

export interface AssignmentOverview {
  lessonId: string;
  title: string;
  kind: AssignmentKind;
  required: boolean;
  dueAmount: number | null;
  dueUnit: AssignmentDueUnit | null;
  status: AssignmentStatus;
  startedAt: string | null;
  dueAt: string | null;
  /** Délai dépassé sans rien rendre. */
  overdue: boolean;
  acceptedExtensions: string[];
  maxFileMb: number;
  maxFiles: number;
  deposits: AssignmentDeposit[];
}
