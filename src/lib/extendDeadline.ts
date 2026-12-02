/**
 * extendDeadline — prolonger la date limite d'une échéance. Logique pure (sans dépendance), testée avec `node --test`.
 * Mêmes règles que le serveur : la nouvelle date est postérieure à l'actuelle et n'est pas dans le passé ; le motif est obligatoire.
 * Dates au format AAAA-MM-JJ (champ date).
 */
const DAY_MS = 24 * 60 * 60 * 1000;

/** Ajoute des jours à une date AAAA-MM-JJ (calcul en UTC : jamais de décalage d'heure d'été ni de fuseau). */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) + days * DAY_MS).toISOString().slice(0, 10);
}

/** La plus petite date acceptable : le lendemain de la date limite actuelle, mais jamais avant aujourd'hui. */
export function minNewDueDate(currentDue: string | null | undefined, today: string): string {
  const afterCurrent = currentDue ? addDays(currentDue, 1) : today;
  return afterCurrent > today ? afterCurrent : today;
}

/** Proposition par défaut : une semaine à partir d'aujourd'hui (ou du minimum, s'il est plus tard). */
export function defaultNewDueDate(currentDue: string | null | undefined, today: string): string {
  const week = addDays(today, 7);
  const min = minNewDueDate(currentDue, today);
  return week > min ? week : min;
}

export interface ExtensionErrors { dueDate?: string; reason?: string }

export function validateExtension(
  input: { dueDate: string; reason: string },
  currentDue: string | null | undefined,
  today: string,
): ExtensionErrors {
  const errors: ExtensionErrors = {};
  if (!input.dueDate) errors.dueDate = "La nouvelle date limite est obligatoire.";
  else if (input.dueDate < today) errors.dueDate = "La nouvelle date limite ne peut pas être dans le passé.";
  else if (currentDue && input.dueDate <= currentDue) errors.dueDate = "La nouvelle date doit être postérieure à la date limite actuelle.";
  if (!input.reason.trim()) errors.reason = "Le motif est obligatoire.";
  else if (input.reason.trim().length > 1000) errors.reason = "Le motif est trop long (1000 caractères au plus).";
  return errors;
}
