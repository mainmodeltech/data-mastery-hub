/**
 * Onglet « Vue d'ensemble » : où en est la cohorte d'un coup d'œil, et qui relancer en premier.
 */
import { useMemo } from "react";
import { Link } from "react-router-dom";

import { Card } from "@/components/shared";
import { MessagesCard, QuestionsCard, TrainerAssign } from "@/components/admin/SessionActions";
import { cn } from "@/lib/utils";
import {
  SEGMENT_LABELS, SEGMENT_ORDER, funnel, lastSeenLabel, segmentCounts, segmentHelp, sortLearners,
} from "@/lib/tracking";
import type { LearnerSegment, SessionTracking } from "@/types/evaluation.type";
import { Avatar, SegmentPill } from "./shared";
import { formatDate } from "./format";

const TILE_ACCENT: Record<LearnerSegment, string> = {
  ACTIVE: "border-l-[#1F6B4F]",
  SLOWING: "border-l-[#8A5A00]",
  DROPPED: "border-l-[#B3261E]",
  NOT_STARTED: "border-l-[#9A9183]",
  WAITING: "border-l-[#CFC7B8]",
  COMPLETED: "border-l-[#1A3A5B]",
};

export function OverviewTab({
  tracking, sessionId, canAssignTrainer, learnerHref, onPickSegment,
}: {
  tracking: SessionTracking;
  sessionId: string;
  canAssignTrainer: boolean;
  /** null : la fiche détaillée n'est pas disponible (données de démonstration) */
  learnerHref: ((learnerId: string) => string) | null;
  onPickSegment: (segment: LearnerSegment) => void;
}) {
  const counts = useMemo(() => segmentCounts(tracking.learners), [tracking.learners]);
  const steps = useMemo(() => funnel(tracking.learners), [tracking.learners]);
  const toFollow = useMemo(
    () => sortLearners(
      tracking.learners.filter((l) => l.segment === "DROPPED" || l.segment === "SLOWING" || l.segment === "NOT_STARTED"),
      "ATTENTION",
    ).slice(0, 6),
    [tracking.learners],
  );
  const toFollowTotal = counts.DROPPED + counts.SLOWING + counts.NOT_STARTED;
  const dates = `${formatDate(tracking.startDate)} → ${formatDate(tracking.endDate)}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-5">
        <Card radius="stat" className="flex flex-col gap-4 border border-[#E7E0D4] p-5 lg:p-6">
          <div>
            <h2 className="font-heading text-xl font-bold text-navy">Où en sont les apprenants</h2>
            <p className="text-sm text-ink-secondary">
              « Actif » : vu dans les {tracking.activeHours} dernières heures · « Décroché » : pas vu depuis plus de {tracking.slowingDays} jours.
              Un clic ouvre la liste filtrée.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {SEGMENT_ORDER.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => onPickSegment(s)}
                  title={segmentHelp(s, tracking.activeHours, tracking.slowingDays)}
                  className={cn(
                    "flex w-full flex-col items-start gap-1 rounded-xl border border-[#E7E0D4] border-l-4 bg-white px-4 py-3 text-left transition-colors hover:bg-app-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy",
                    TILE_ACCENT[s],
                  )}
                >
                  <span className="font-heading text-[1.75rem] font-extrabold leading-none text-navy">{counts[s]}</span>
                  <span className="text-sm font-semibold text-ink">{SEGMENT_LABELS[s]}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card radius="stat" className="flex flex-col gap-4 border border-[#E7E0D4] p-5 lg:p-6">
          <h2 className="font-heading text-xl font-bold text-navy">Parcours de la cohorte</h2>
          {tracking.learners.length === 0 ? (
            <p className="text-sm text-ink-secondary">Aucun apprenant inscrit à cette session pour le moment.</p>
          ) : (
            <ol className="flex flex-col gap-3">
              {steps.map((step) => (
                <li key={step.key} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm">
                  <span className="text-ink-secondary">{step.label}</span>
                  <div className="h-3 overflow-hidden rounded-pill bg-[#ECE6DB]" aria-hidden="true">
                    <div className="h-full rounded-pill bg-navy" style={{ width: `${step.percent}%` }} />
                  </div>
                  <span className="text-right font-semibold text-ink">{step.count} · {step.percent} %</span>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card radius="stat" className="flex flex-col gap-3 border border-[#E7E0D4] p-5 lg:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-heading text-xl font-bold text-navy">À relancer en priorité</h2>
            {toFollowTotal > 6 && (
              <button type="button" onClick={() => onPickSegment("DROPPED")} className="text-sm font-semibold text-navy underline underline-offset-2 hover:text-cta">
                Voir les {toFollowTotal}
              </button>
            )}
          </div>
          {toFollow.length === 0 ? (
            <p className="text-sm text-ink-secondary">Personne à relancer pour l'instant.</p>
          ) : (
            <ul className="flex flex-col">
              {toFollow.map((l) => {
                const href = learnerHref?.(l.learnerId);
                const identity = (
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar name={l.name} />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-bold text-ink">{l.name}</span>
                      <span className="truncate text-xs text-ink-secondary">{l.subtitle}</span>
                    </span>
                  </span>
                );
                return (
                  <li key={l.learnerId} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D4] py-3 text-sm last:border-b-0">
                    {href ? <Link to={href} className="min-w-0 hover:underline">{identity}</Link> : identity}
                    <span className="flex flex-wrap items-center gap-3">
                      <span className="text-ink-secondary">{lastSeenLabel(l.lastActivityAt)} · {l.progressPercent} %</span>
                      <SegmentPill segment={l.segment} />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <Card radius="stat" className="flex flex-col gap-1 border border-[#E7E0D4] p-5 lg:p-6">
          <h2 className="mb-2 font-heading text-xl font-bold text-navy">Session</h2>
          {[
            ["Formation", tracking.formationTitle],
            ["Dispensé par", tracking.deliveredBy],
            ["Formateur", tracking.trainerName ?? "—"],
            ["Dates", dates],
            ["Format", tracking.formatLabel],
            ["Statut", tracking.statusLabel],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-[#E7E0D4] py-2 text-sm last:border-b-0">
              <span className="text-ink-secondary">{k}</span>
              <span className="text-right font-semibold">{v}</span>
            </div>
          ))}
          {canAssignTrainer && <TrainerAssign sessionId={sessionId} currentName={tracking.trainerName} />}
        </Card>

        <QuestionsCard sessionId={sessionId} />
        <MessagesCard sessionId={sessionId} />
      </div>
    </div>
  );
}
