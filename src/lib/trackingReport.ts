/**
 * trackingReport.ts — semaines, tendances et répartition du rapport de suivi (page /admin/suivi).
 *
 * Les dates sont des chaînes « aaaa-mm-jj » (le serveur travaille en jours, pas en instants) : on calcule en UTC
 * pour qu'aucun fuseau horaire ne décale un jour. Aucune dépendance à React : testé avec `npm run test:unit`.
 */
import type { LearnerSegment } from "../types/evaluation.type.ts";
import { SEGMENT_ORDER } from "./tracking.ts";

const DAY_MS = 86_400_000;
const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function parse(iso: string): number {
  const m = ISO.exec(iso);
  if (!m) throw new Error(`Date invalide : ${iso}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function format(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(iso: string, days: number): string {
  return format(parse(iso) + days * DAY_MS);
}

/** Lundi de la semaine qui contient ce jour. */
export function mondayOf(iso: string): string {
  const weekday = new Date(parse(iso)).getUTCDay(); // 0 = dimanche
  return addDays(iso, -((weekday + 6) % 7));
}

/** Aujourd'hui, au format du serveur, dans le fuseau de l'appareil. */
export function todayIso(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Semaine précédente ou suivante (lundi → lundi). */
export function shiftWeek(from: string, weeks: number): string {
  return addDays(mondayOf(from), weeks * 7);
}

/** On ne navigue pas vers une semaine qui n'a pas commencé. */
export function canGoNext(from: string, today: string): boolean {
  return shiftWeek(from, 1) <= today;
}

/** La semaine contient aujourd'hui : ses chiffres sont partiels. */
export function isCurrentWeek(from: string, today: string): boolean {
  return from <= today && today <= addDays(from, 6);
}

/** « 30 nov. – 6 déc. 2026 », ou « 28 déc. 2026 – 3 janv. 2027 » à cheval sur deux années. */
export function periodLabel(from: string, to: string): string {
  const a = new Date(parse(from));
  const b = new Date(parse(to));
  const left = `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]}`;
  const right = `${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]} ${b.getUTCFullYear()}`;
  if (a.getUTCFullYear() !== b.getUTCFullYear()) return `${left} ${a.getUTCFullYear()} – ${right}`;
  return from === to ? right : `${left} – ${right}`;
}

export interface Trend {
  delta: number;
  direction: "up" | "down" | "same";
  label: string;
}

/** Évolution par rapport à la période précédente (« +3 », « −2 », « stable »). */
export function trend(now: number, previous: number): Trend {
  const delta = now - previous;
  if (delta === 0) return { delta, direction: "same", label: "stable" };
  return delta > 0
    ? { delta, direction: "up", label: `+${delta}` }
    : { delta, direction: "down", label: `−${Math.abs(delta)}` };
}

export interface SegmentShare {
  segment: LearnerSegment;
  count: number;
  /** Part de la cohorte, arrondie ; la somme des parts affichées peut différer de 100 de quelques points. */
  percent: number;
}

/** Répartition d'une cohorte par situation, dans l'ordre d'affichage, sans les situations vides. */
export function segmentShares(segments: Partial<Record<LearnerSegment, number>>, total: number): SegmentShare[] {
  if (total <= 0) return [];
  return SEGMENT_ORDER
    .map((segment) => ({ segment, count: segments[segment] ?? 0 }))
    .filter((s) => s.count > 0)
    .map((s) => ({ ...s, percent: Math.round((s.count * 100) / total) }));
}

/** Couleurs des situations (mêmes que les tuiles de la vue d'ensemble d'une cohorte). */
export const SEGMENT_COLORS: Record<LearnerSegment, string> = {
  ACTIVE: "#1F6B4F",
  SLOWING: "#8A5A00",
  DROPPED: "#B3261E",
  NOT_STARTED: "#9A9183",
  WAITING: "#CFC7B8",
  COMPLETED: "#1A3A5B",
};

/** Texte lu à voix haute pour la barre de répartition : « 3 actifs, 2 décrochés… ». */
export function segmentSummary(shares: SegmentShare[], labels: Record<LearnerSegment, string>): string {
  return shares.map((s) => `${s.count} ${labels[s.segment].toLowerCase()}`).join(", ");
}
