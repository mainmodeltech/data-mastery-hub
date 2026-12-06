/**
 * tracking.ts — lecture du suivi d'une cohorte (page /admin/sessions/:id).
 *
 * Le serveur décide du segment de chaque apprenant et fournit les seuils ; ici on ne fait que compter,
 * filtrer, trier et formuler. Aucune dépendance à React : testé avec `npm run test:unit`.
 */
import type { LearnerSegment, LessonStat, QuizStat, TrackedLearner } from "../types/evaluation.type.ts";

export const SEGMENT_ORDER: LearnerSegment[] = ["ACTIVE", "SLOWING", "DROPPED", "NOT_STARTED", "WAITING", "COMPLETED"];

export const SEGMENT_LABELS: Record<LearnerSegment, string> = {
  ACTIVE: "Actifs",
  SLOWING: "À surveiller",
  DROPPED: "Décrochés",
  NOT_STARTED: "Pas démarré",
  WAITING: "En attente d'ouverture",
  COMPLETED: "Terminé",
};

/** Libellé au singulier, pour la pastille d'une ligne. */
export const SEGMENT_PILL_LABELS: Record<LearnerSegment, string> = {
  ACTIVE: "Actif",
  SLOWING: "À surveiller",
  DROPPED: "Décroché",
  NOT_STARTED: "Pas démarré",
  WAITING: "En attente",
  COMPLETED: "Terminé",
};

export type SegmentTone = "success" | "warning" | "error" | "neutral" | "info";

export const SEGMENT_TONES: Record<LearnerSegment, SegmentTone> = {
  ACTIVE: "success",
  SLOWING: "warning",
  DROPPED: "error",
  NOT_STARTED: "neutral",
  WAITING: "neutral",
  COMPLETED: "info",
};

/** Explication d'un segment, avec les seuils réellement appliqués par le serveur. */
export function segmentHelp(segment: LearnerSegment, activeHours: number, slowingDays: number): string {
  switch (segment) {
    case "ACTIVE": return `Vu dans les ${durationLabel(activeHours)}.`;
    case "SLOWING": return `Pas vu depuis plus de ${durationLabel(activeHours)}, mais moins de ${slowingDays} jours.`;
    case "DROPPED": return `Pas vu depuis plus de ${slowingDays} jours : à relancer.`;
    case "NOT_STARTED": return "Accès ouvert, aucune leçon ouverte pour l'instant.";
    case "WAITING": return "La date d'ouverture de son accès n'est pas encore arrivée.";
    case "COMPLETED": return "Toutes les leçons sont terminées.";
  }
}

/** 48 → « 48 h », 72 → « 3 jours », 24 → « 24 h ». */
export function durationLabel(hours: number): string {
  if (hours >= 48 && hours % 24 === 0) return `${hours / 24} jours`;
  return `${hours} h`;
}

export function segmentCounts(learners: Pick<TrackedLearner, "segment">[]): Record<LearnerSegment, number> {
  const counts: Record<LearnerSegment, number> = { ACTIVE: 0, SLOWING: 0, DROPPED: 0, NOT_STARTED: 0, WAITING: 0, COMPLETED: 0 };
  for (const l of learners) counts[l.segment] += 1;
  return counts;
}

export interface FunnelStep {
  key: "ENROLLED" | "STARTED" | "HALF" | "COMPLETED";
  label: string;
  count: number;
  /** Part des inscrits, 0–100 */
  percent: number;
}

export function percentOf(part: number, total: number): number {
  return total <= 0 ? 0 : Math.round((part * 100) / total);
}

/** Entonnoir : inscrits → ont commencé → à mi-parcours ou plus → ont terminé. */
export function funnel(learners: Pick<TrackedLearner, "startedAt" | "progressPercent" | "segment">[]): FunnelStep[] {
  const total = learners.length;
  const started = learners.filter((l) => l.startedAt != null || l.progressPercent > 0).length;
  const half = learners.filter((l) => l.progressPercent >= 50).length;
  const done = learners.filter((l) => l.segment === "COMPLETED").length;
  return [
    { key: "ENROLLED", label: "Inscrits", count: total, percent: total === 0 ? 0 : 100 },
    { key: "STARTED", label: "Ont commencé", count: started, percent: percentOf(started, total) },
    { key: "HALF", label: "À mi-parcours ou plus", count: half, percent: percentOf(half, total) },
    { key: "COMPLETED", label: "Ont terminé", count: done, percent: percentOf(done, total) },
  ];
}

/**
 * « il y a 3 h », « hier », « il y a 5 jours » ; « Jamais vu » sans date.
 * `now` est passé en argument pour que le résultat soit prévisible (tests, rendu stable).
 */
export function lastSeenLabel(iso: string | null, now: number = Date.now()): string {
  if (!iso) return "Jamais vu";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "Jamais vu";
  const minutes = Math.floor((now - then) / 60_000);
  if (minutes < 2) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Hier";
  if (days < 60) return `Il y a ${days} jours`;
  return `Il y a ${Math.floor(days / 30)} mois`;
}

export type SegmentFilter = LearnerSegment | "ALL" | "TO_FOLLOW";

/** « À suivre » regroupe ceux qu'il faut relancer : à surveiller, décrochés et pas démarrés. */
const TO_FOLLOW: LearnerSegment[] = ["SLOWING", "DROPPED", "NOT_STARTED"];

function normalize(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function filterLearners<T extends Pick<TrackedLearner, "segment" | "name" | "subtitle">>(
  learners: T[], segment: SegmentFilter, query: string,
): T[] {
  const q = normalize(query.trim());
  return learners.filter((l) => {
    if (segment === "TO_FOLLOW" ? !TO_FOLLOW.includes(l.segment) : segment !== "ALL" && l.segment !== segment) return false;
    return q === "" || normalize(`${l.name} ${l.subtitle ?? ""}`).includes(q);
  });
}

export type LearnerSort = "ATTENTION" | "PROGRESS" | "LAST_SEEN" | "NAME";

/** Rang d'urgence : ceux à relancer d'abord. */
const ATTENTION_RANK: Record<LearnerSegment, number> = {
  DROPPED: 0, SLOWING: 1, NOT_STARTED: 2, ACTIVE: 3, WAITING: 4, COMPLETED: 5,
};

export function sortLearners<T extends Pick<TrackedLearner, "segment" | "name" | "progressPercent" | "lastActivityAt">>(
  learners: T[], sort: LearnerSort,
): T[] {
  const time = (l: T) => (l.lastActivityAt ? new Date(l.lastActivityAt).getTime() : 0);
  const byName = (a: T, b: T) => a.name.localeCompare(b.name, "fr");
  const copy = [...learners];
  switch (sort) {
    case "ATTENTION":
      // À segment égal, le plus silencieux d'abord
      return copy.sort((a, b) => ATTENTION_RANK[a.segment] - ATTENTION_RANK[b.segment] || time(a) - time(b) || byName(a, b));
    case "PROGRESS":
      return copy.sort((a, b) => a.progressPercent - b.progressPercent || byName(a, b));
    case "LAST_SEEN":
      return copy.sort((a, b) => time(b) - time(a) || byName(a, b));
    case "NAME":
      return copy.sort(byName);
  }
}

/** Part des apprenants ayant terminé une leçon, sur ceux inscrits. */
export function lessonCompletionPercent(stat: Pick<LessonStat, "learnersCompleted">, enrolled: number): number {
  return percentOf(stat.learnersCompleted, enrolled);
}

/** Une leçon que beaucoup ouvrent sans la terminer : à regarder (moins de 50 % de terminaison parmi ceux qui l'ont ouverte). */
export function isFrictionLesson(stat: Pick<LessonStat, "learnersStarted" | "learnersCompleted">): boolean {
  return stat.learnersStarted >= 3 && stat.learnersCompleted * 2 < stat.learnersStarted;
}

/** Taux de réussite d'un quiz parmi ceux qui l'ont tenté ; null si personne. */
export function quizPassRate(stat: Pick<QuizStat, "learnersAttempted" | "learnersPassed">): number | null {
  return stat.learnersAttempted === 0 ? null : percentOf(stat.learnersPassed, stat.learnersAttempted);
}

/** Tentatives moyennes par apprenant, une décimale ; null si personne. */
export function attemptsPerLearner(stat: Pick<QuizStat, "learnersAttempted" | "totalAttempts">): number | null {
  return stat.learnersAttempted === 0 ? null : Math.round((stat.totalAttempts / stat.learnersAttempted) * 10) / 10;
}

/** Durée de lecture « 12 min 05 s » à partir de secondes ; « — » sans valeur. */
export function secondsLabel(seconds: number | null | undefined): string {
  if (seconds == null || seconds <= 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m === 0 ? `${s} s` : `${m} min ${String(s).padStart(2, "0")} s`;
}

/**
 * Les 28 derniers jours (le plus ancien d'abord) avec, pour chacun, si l'apprenant est venu.
 * `today` au format aaaa-mm-jj dans le fuseau de l'équipe : le serveur ne renvoie que des dates, sans heure.
 */
export function activityGrid(recentActiveDays: string[], today: string, days = 28): { date: string; active: boolean }[] {
  const active = new Set(recentActiveDays);
  const [y, m, d] = today.split("-").map(Number);
  const base = Date.UTC(y, m - 1, d);
  const out: { date: string; active: boolean }[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(base - i * 86_400_000).toISOString().slice(0, 10);
    out.push({ date, active: active.has(date) });
  }
  return out;
}
