/**
 * Mises en forme du suivi (initiales, couleurs, dates) : fonctions pures, sans composant.
 */
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const AVATAR_COLORS = ["#5B4B8A", "#0F5C73", "#8A5A00", "#1A3A5B", "#9A2E06", "#1F6B4F"];

export function initials(name: string): string {
  return name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export function avatarColor(name: string): string {
  return AVATAR_COLORS[name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
}

export function formatDate(iso: string | null | undefined, pattern = "d MMM yyyy"): string {
  return iso ? format(new Date(iso), pattern, { locale: fr }) : "—";
}

export function formatDateTime(iso: string | null | undefined): string {
  return formatDate(iso, "d MMM yyyy 'à' HH:mm");
}

export function progressColor(percent: number): string {
  return percent >= 85 ? "#1F6B4F" : "#8A5A00";
}
