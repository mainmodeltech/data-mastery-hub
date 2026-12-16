/**
 * Travaux à rendre, côté apprenant : libellés et calculs d'affichage, en fonctions pures.
 * Le serveur reste seul juge (échéance, retard, droits) ; ces fonctions ne font que présenter.
 * Imports relatifs en `.ts` : le fichier est exécuté tel quel par `node --test`.
 */
import type { AssignmentDeposit, AssignmentOverview, AssignmentStatus } from "../types/assignment.type.ts";
import type { AssignmentKind } from "../types/course.type.ts";

const KIND_NAME: Record<AssignmentKind, string> = { TP: "TP", EXERCICE: "Exercice", PRATIQUE: "Pratique" };
export const kindName = (kind: AssignmentKind): string => KIND_NAME[kind] ?? "Travail";

export const STATUS_LABEL: Record<AssignmentStatus, string> = {
  NOT_STARTED: "Pas commencé",
  OPENED: "En cours",
  SUBMITTED: "Rendu, en attente de correction",
  CHANGES_REQUESTED: "À reprendre",
  VALIDATED: "Validé",
};

/** L'apprenant peut ajouter des fichiers et rendre. */
export const canEdit = (status: AssignmentStatus): boolean => status === "OPENED" || status === "CHANGES_REQUESTED";

/** « Vous aurez 3 jours… » avant l'ouverture. */
export function allowanceLabel(o: Pick<AssignmentOverview, "dueAmount" | "dueUnit">): string | null {
  if (!o.dueAmount || !o.dueUnit) return null;
  const unit = o.dueUnit === "HOURS" ? "heure" : "jour";
  return `${o.dueAmount} ${unit}${o.dueAmount > 1 ? "s" : ""}`;
}

/** Durée en clair : « 2 j 4 h », « 3 h 15 », « 12 min », « moins d'une minute ». */
export function durationLabel(ms: number): string {
  const minutes = Math.floor(Math.abs(ms) / 60000);
  if (minutes < 1) return "moins d'une minute";
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  if (days > 0) return hours > 0 ? `${days} j ${hours} h` : `${days} j`;
  if (hours > 0) return mins > 0 ? `${hours} h ${String(mins).padStart(2, "0")}` : `${hours} h`;
  return `${mins} min`;
}

/**
 * Temps restant ou dépassé par rapport à l'échéance (heure du site, sans fuseau, comme les dates de live).
 * Nul sans échéance.
 */
export function deadlineLabel(dueAt: string | null, now: Date): { text: string; overdue: boolean } | null {
  if (!dueAt) return null;
  const diff = new Date(dueAt).getTime() - now.getTime();
  return diff >= 0
    ? { text: `Il vous reste ${durationLabel(diff)}`, overdue: false }
    : { text: `Délai dépassé depuis ${durationLabel(diff)}`, overdue: true };
}

/** Le dépôt en cours (brouillon), s'il y en a un. */
export const draftOf = (o: Pick<AssignmentOverview, "deposits">): AssignmentDeposit | undefined => {
  const last = o.deposits[o.deposits.length - 1];
  return last && last.submittedAt === null ? last : undefined;
};

/** Dépôts déjà rendus, du plus ancien au plus récent. */
export const submittedDeposits = (o: Pick<AssignmentOverview, "deposits">): AssignmentDeposit[] =>
  o.deposits.filter((d) => d.submittedAt !== null);

/** Le brouillon contient au moins un fichier : on peut rendre. */
export const canSubmit = (o: Pick<AssignmentOverview, "status" | "deposits">): boolean =>
  canEdit(o.status) && (draftOf(o)?.files.length ?? 0) > 0;

/** Extension d'un nom de fichier, en minuscules (vide s'il n'y en a pas). */
export function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i < 0 ? "" : name.slice(i + 1).toLowerCase();
}

/** Premier problème d'un fichier avant envoi (le serveur revalide), ou null. */
export function fileProblem(file: { name: string; size: number }, o: Pick<AssignmentOverview, "acceptedExtensions" | "maxFileMb" | "maxFiles">, already: number): string | null {
  if (already >= o.maxFiles) return `${o.maxFiles} fichiers au maximum : retirez-en un avant d'en ajouter.`;
  if (file.size === 0) return `« ${file.name} » est vide.`;
  if (file.size > o.maxFileMb * 1024 * 1024) return `« ${file.name} » dépasse ${o.maxFileMb} Mo.`;
  if (!o.acceptedExtensions.includes(extensionOf(file.name))) return `« ${file.name} » : ce type de fichier n'est pas accepté.`;
  return null;
}

// ── Correction ───────────────────────────────────────────────────────────────

export const MAX_REVIEW_MESSAGE = 5000;

/** Premier problème d'une décision de correction avant envoi (le serveur revalide), ou null. */
export function reviewProblem(decision: "VALIDATED" | "CHANGES_REQUESTED", message: string): string | null {
  const text = message.trim();
  if (decision === "CHANGES_REQUESTED" && text.length === 0) return "Indiquez à l'apprenant ce qu'il doit corriger.";
  if (text.length > MAX_REVIEW_MESSAGE) return `Commentaire trop long (${MAX_REVIEW_MESSAGE} caractères au plus).`;
  return null;
}

export type QueueFilter = "TO_REVIEW" | "ALL" | "CHANGES_REQUESTED" | "VALIDATED";

export const QUEUE_FILTER_LABEL: Record<QueueFilter, string> = {
  TO_REVIEW: "À corriger",
  CHANGES_REQUESTED: "À reprendre",
  VALIDATED: "Validés",
  ALL: "Tous",
};

/** Filtre la file côté écran (le serveur renvoie tout ce qui a été rendu, l'attente en tête). */
export function filterQueue<T extends { status: string }>(items: T[], filter: QueueFilter): T[] {
  if (filter === "ALL") return items;
  const wanted = filter === "TO_REVIEW" ? "SUBMITTED" : filter;
  return items.filter((i) => i.status === wanted);
}

/** Nombre de travaux qui attendent une correction. */
export const toReviewCount = (items: { status: string }[]): number => items.filter((i) => i.status === "SUBMITTED").length;

/** « Reprise n° 2 » / « Premier rendu » : numéro de dépôt (1 = premier rendu). */
export const depositLabel = (number: number): string => (number <= 1 ? "Premier rendu" : `Reprise n° ${number - 1}`);
