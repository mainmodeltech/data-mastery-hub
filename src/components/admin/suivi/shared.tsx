/**
 * Éléments communs aux onglets du suivi de session et à la fiche d'un apprenant.
 */
import { Pill } from "@/components/shared";
import { SEGMENT_PILL_LABELS, SEGMENT_TONES } from "@/lib/tracking";
import type { LearnerSegment } from "@/types/evaluation.type";
import { avatarColor, initials, progressColor } from "./format";

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-pill font-bold text-white ${size === "lg" ? "h-14 w-14 text-lg" : "h-8 w-8 text-xs"}`}
      style={{ background: avatarColor(name) }}
    >
      {initials(name)}
    </span>
  );
}

export function SegmentPill({ segment }: { segment: LearnerSegment }) {
  return <Pill variant={SEGMENT_TONES[segment]}>{SEGMENT_PILL_LABELS[segment]}</Pill>;
}

/** Barre de progression lisible aussi sans la couleur (valeur annoncée et affichée). */
export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-pill bg-[#ECE6DB]"
    >
      <div className="h-full rounded-pill" style={{ width: `${percent}%`, background: progressColor(percent) }} />
    </div>
  );
}

/** Message d'un onglet sans contenu. */
export function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="px-1 py-6 text-sm text-ink-secondary">{children}</p>;
}
