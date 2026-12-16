/**
 * lockedProgramme — logique pure du programme verrouillé : avant l'ouverture de sa cohorte, l'apprenant voit la structure du cours
 * (titres, types, durées, date des lives) avec des cadenas, jamais le contenu. Sans dépendance (tests/unit/lockedProgramme.test.ts).
 *
 * Le serveur ne livre rien d'autre que la structure ; ces fonctions ne font que l'afficher.
 */

export type LockedLessonType = "VIDEO" | "RESOURCE" | "LIVE" | "QUIZ" | "ASSIGNMENT";

export interface LockedLessonLike {
  type: LockedLessonType;
  durationSeconds?: number | null;
  liveAt?: string | null;
  quiz?: { questionCount: number } | null;
  resources: { name: string }[];
}

const TYPE_LABEL: Record<LockedLessonType, string> = {
  VIDEO: "Vidéo",
  RESOURCE: "Ressources",
  LIVE: "Live",
  QUIZ: "Quiz",
  ASSIGNMENT: "Travail à rendre",
};

export function lessonTypeLabel(type: LockedLessonType): string {
  return TYPE_LABEL[type];
}

/** « 5 décembre 2026 » à partir d'une date ISO (AAAA-MM-JJ) ; chaîne vide si absente ou illisible. Fuseau neutre : pas de décalage d'un jour. */
export function formatOpensOn(iso: string | null | undefined): string {
  const m = typeof iso === "string" ? iso.match(/^(\d{4})-(\d{2})-(\d{2})/) : null;
  if (!m) return "";
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

/** « jeudi 10 décembre à 18:00 » à partir d'une heure locale ISO du site (sans fuseau). Vide si absente ou illisible. */
export function formatLiveAt(iso: string | null | undefined): string {
  const m = typeof iso === "string" ? iso.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/) : null;
  if (!m) return "";
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(date.getTime())) return "";
  const day = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(date);
  return `${day} à ${m[4]}:${m[5]}`;
}

/** Durée courte : « 12 min », « 1 h 05 ». Vide si inconnue. */
export function shortDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "";
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const mm = minutes % 60;
  return mm === 0 ? `${h} h` : `${h} h ${String(mm).padStart(2, "0")}`;
}

/** Ligne d'information d'une leçon verrouillée : type · durée / date du live / nombre de questions. */
export function lockedLessonInfo(lesson: LockedLessonLike): string {
  const parts: string[] = [lessonTypeLabel(lesson.type)];
  if (lesson.type === "LIVE") {
    const when = formatLiveAt(lesson.liveAt);
    if (when) parts.push(when);
  } else if (lesson.type === "QUIZ") {
    const n = lesson.quiz?.questionCount ?? 0;
    if (n > 0) parts.push(`${n} question${n > 1 ? "s" : ""}`);
  } else if (lesson.type === "RESOURCE") {
    const n = lesson.resources.length;
    if (n > 0) parts.push(`${n} fichier${n > 1 ? "s" : ""}`);
  }
  const duration = shortDuration(lesson.durationSeconds);
  if (duration && lesson.type !== "LIVE") parts.push(duration);
  return parts.join(" · ");
}

/** Phrase d'ouverture affichée en tête du programme verrouillé. */
export function opensMessage(opensOn: string | null | undefined): string {
  const day = formatOpensOn(opensOn);
  return day
    ? `Cette formation démarre le ${day}. Le contenu s'ouvrira à cette date.`
    : "Cette formation n'a pas encore démarré. Le contenu s'ouvrira à la date de début.";
}
