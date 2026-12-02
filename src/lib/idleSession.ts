/**
 * idleSession — déconnexion pour inactivité. Logique pure (sans dépendance), testée avec `node --test`.
 *
 * Règle : après 15 minutes sans activité de la personne (souris, clavier, toucher, défilement, ou une vidéo / un audio en lecture),
 * la session est fermée. Deux minutes avant, un avertissement propose de rester connecté. Tant que la personne est active, le site
 * garde la session ouverte en la rafraîchissant (le serveur applique la même limite de 15 minutes sur son jeton de session).
 */

/** Inactivité tolérée avant déconnexion : la même limite que le serveur (plafond dur de 15 minutes). */
export const SESSION_IDLE_MINUTES = 15;
export const SESSION_IDLE_MS = SESSION_IDLE_MINUTES * 60 * 1000;
/** L'avertissement apparaît 2 minutes avant la déconnexion. */
export const WARNING_LEAD_MS = 2 * 60 * 1000;
/** Le jeton d'accès dure 5 minutes : on le renouvelle au plus toutes les 4 minutes tant que la personne est active. */
export const KEEP_ALIVE_MS = 4 * 60 * 1000;

export type IdleStatus = "active" | "warning" | "expired";

export interface IdleState {
  status: IdleStatus;
  /** Temps restant avant la déconnexion (0 si déjà expirée). */
  remainingMs: number;
}

/** État de la session selon la dernière activité (millisecondes, horloge réelle : un ordinateur en veille compte comme inactif). */
export function idleState(now: number, lastActivity: number, idleMs: number = SESSION_IDLE_MS, warnMs: number = WARNING_LEAD_MS): IdleState {
  const remainingMs = Math.max(0, lastActivity + idleMs - now);
  if (remainingMs <= 0) return { status: "expired", remainingMs: 0 };
  return { status: remainingMs <= warnMs ? "warning" : "active", remainingMs };
}

/**
 * Faut-il renouveler la session maintenant ? Oui si la personne a été active depuis le dernier renouvellement et que celui-ci date
 * d'au moins `intervalMs`. Une personne inactive n'obtient jamais de renouvellement : c'est ce qui laisse la session expirer.
 */
export function shouldKeepAlive(now: number, lastActivity: number, lastKeepAlive: number, intervalMs: number = KEEP_ALIVE_MS): boolean {
  return lastActivity > lastKeepAlive && now - lastKeepAlive >= intervalMs;
}

/** « 1:05 » : compte à rebours de l'avertissement. */
export function countdownLabel(remainingMs: number): string {
  const total = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
