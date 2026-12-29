/**
 * Travaux à rendre (TP, exercice, pratique) : règles de l'éditeur de programme, en fonctions pures.
 * Le serveur revalide tout (AssignmentRules) : ces contrôles évitent seulement un aller-retour.
 * Imports relatifs en `.ts` : le fichier est exécuté tel quel par `node --test`.
 */
import type { AssignmentDueUnit, AssignmentSettings, Lesson } from "../types/course.type.ts";

/** Un module a 0 à 4 travaux (brouillons compris). */
export const MAX_ASSIGNMENTS_PER_MODULE = 4;
/** Bornes du délai, par unité (identiques à celles du serveur). */
export const MAX_DUE: Record<AssignmentDueUnit, number> = { HOURS: 720, DAYS: 180 };

/** Réglages d'un nouveau travail : TP facultatif, sans échéance. */
export const defaultAssignment = (): AssignmentSettings => ({ kind: "TP", dueAmount: null, dueUnit: null, required: false });

export const countAssignments = (lessons: Pick<Lesson, "type">[]): number => lessons.filter((l) => l.type === "ASSIGNMENT").length;

/** Délai en clair : « 3 jours », « 1 jour », « 48 heures », « Sans échéance ». */
export function dueLabel(a: Pick<AssignmentSettings, "dueAmount" | "dueUnit"> | null | undefined): string {
  if (!a || !a.dueAmount || !a.dueUnit) return "Sans échéance";
  const unit = a.dueUnit === "HOURS" ? "heure" : "jour";
  return `${a.dueAmount} ${unit}${a.dueAmount > 1 ? "s" : ""}`;
}

/**
 * Une leçon compte pour la progression (déblocage du module suivant, pourcentage, certificat) : toutes, sauf un travail facultatif,
 * qui ne bloque jamais. Même règle que le serveur (`CourseLesson.countsForProgress`).
 */
export function countsForProgress(lesson: { type: string; assignment?: AssignmentSettings | null }): boolean {
  return lesson.type !== "ASSIGNMENT" || lesson.assignment?.required === true;
}

/**
 * La leçon doit être terminée pour ouvrir le module suivant : un live, à date fixe, ne bloque jamais (il compte toujours
 * dans la progression). Même règle que le serveur (`CourseLesson.blocksNextModule`).
 */
export function blocksNextModule(lesson: { type: string; assignment?: AssignmentSettings | null }): boolean {
  return lesson.type !== "LIVE" && countsForProgress(lesson);
}

/** Ligne de résumé d'un travail dans la liste du programme : « TP · 3 jours · obligatoire ». */
export function assignmentSummary(a: AssignmentSettings | null | undefined, kindLabels: Record<string, string>): string {
  if (!a) return "Travail à rendre";
  return [kindLabels[a.kind] ?? a.kind, dueLabel(a), a.required ? "obligatoire" : "facultatif"].join(" · ");
}

/** Premier problème des réglages d'un travail, ou null. */
export function assignmentProblem(a: AssignmentSettings | null | undefined): string | null {
  if (!a) return null;
  const hasAmount = a.dueAmount != null;
  const hasUnit = a.dueUnit != null;
  if (hasAmount !== hasUnit) return "indiquez la durée et l'unité du délai, ou laissez les deux vides (sans échéance)";
  if (hasAmount && hasUnit) {
    const max = MAX_DUE[a.dueUnit as AssignmentDueUnit];
    if (!Number.isInteger(a.dueAmount) || (a.dueAmount as number) < 1 || (a.dueAmount as number) > max) {
      return `le délai doit être un nombre entier entre 1 et ${max} ${a.dueUnit === "HOURS" ? "heures" : "jours"}`;
    }
  }
  return null;
}
