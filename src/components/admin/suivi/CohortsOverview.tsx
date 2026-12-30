/**
 * Onglet « Cohortes » de /admin/suivi : où en est chaque cohorte en cours, et qui relancer en priorité.
 */
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { Card } from "@/components/shared";
import { useTrackingOverview } from "@/hooks/useTracking";
import { SEGMENT_LABELS, lastSeenLabel, segmentHelp } from "@/lib/tracking";
import { SEGMENT_COLORS, segmentShares, segmentSummary } from "@/lib/trackingReport";
import type { CohortSummary, FollowUp } from "@/types/tracking.type";
import { formatDate } from "./format";
import { Avatar, EmptyNote, ProgressBar, SegmentPill } from "./shared";
import { Pager } from "@/components/admin/AdminKit";
import { usePagination } from "@/hooks/usePagination";

function cohortTitle(c: { formationTitle: string; sessionName: string | null }): string {
  return c.sessionName ? `${c.formationTitle} · ${c.sessionName}` : c.formationTitle;
}

function SegmentBar({ cohort }: { cohort: CohortSummary }) {
  const shares = segmentShares(cohort.segments, cohort.learners);
  return (
    <div className="flex flex-col gap-2">
      <div role="img" aria-label={segmentSummary(shares, SEGMENT_LABELS)} className="flex h-3 overflow-hidden rounded-pill bg-[#ECE6DB]">
        {shares.map((s) => (
          <div key={s.segment} style={{ width: `${s.percent}%`, background: SEGMENT_COLORS[s.segment] }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-secondary">
        {shares.map((s) => (
          <li key={s.segment} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: SEGMENT_COLORS[s.segment] }} />
            <span className="font-semibold text-ink">{s.count}</span> {SEGMENT_LABELS[s.segment].toLowerCase()}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CohortCard({ cohort }: { cohort: CohortSummary }) {
  return (
    <Link
      to={`/admin/sessions/${cohort.sessionId}`}
      className="group block rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
    >
      <Card radius="stat" className="flex h-full flex-col gap-4 border border-[#E7E0D4] p-5 transition-colors group-hover:bg-app-bg">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-heading text-lg font-bold text-navy group-hover:underline">{cohortTitle(cohort)}</h3>
          <p className="text-xs text-ink-secondary">
            {formatDate(cohort.startDate)} → {formatDate(cohort.endDate)} · {cohort.trainerName ?? "Formateur à désigner"}
          </p>
        </div>
        <SegmentBar cohort={cohort} />
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 text-sm">
          <span className="text-ink-secondary">Progression moyenne</span>
          <span className="text-right font-semibold text-ink">{cohort.averageProgress} %</span>
          <div className="col-span-2"><ProgressBar percent={cohort.averageProgress} label={`Progression moyenne de ${cohortTitle(cohort)}`} /></div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E0D4] pt-3 text-xs text-ink-secondary">
          <span>{cohort.learners} apprenant{cohort.learners > 1 ? "s" : ""} · vu {lastSeenLabel(cohort.lastActivityAt).toLowerCase()}</span>
          <span className={cohort.toFollow > 0 ? "font-semibold text-warning" : "font-semibold text-success"}>
            {cohort.toFollow > 0 ? `${cohort.toFollow} à relancer` : "Personne à relancer"}
          </span>
        </div>
      </Card>
    </Link>
  );
}

export function FollowUpRow({ f }: { f: FollowUp }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D4] py-3 text-sm last:border-b-0">
      <Link to={`/admin/sessions/${f.sessionId}/apprenants/${f.learnerId}`} className="flex min-w-0 items-center gap-3 hover:underline">
        <Avatar name={f.name} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-bold text-ink">{f.name}</span>
          <span className="truncate text-xs text-ink-secondary">{cohortTitle(f)}</span>
        </span>
      </Link>
      <span className="flex flex-wrap items-center gap-3">
        <span className="text-ink-secondary">{lastSeenLabel(f.lastActivityAt)} · {f.progressPercent} %</span>
        <SegmentPill segment={f.segment} />
      </span>
    </li>
  );
}

export function CohortsOverview({ includeEnded, onIncludeEndedChange }: { includeEnded: boolean; onIncludeEndedChange: (v: boolean) => void }) {
  const { data, isLoading, isError } = useTrackingOverview(includeEnded);

  const paged = usePagination(data?.cohorts ?? [], { resetKey: String(includeEnded) });

  if (isLoading) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" />;
  if (isError || !data) {
    return (
      <div role="alert" className="rounded-card bg-error-bg px-5 py-4 text-sm text-error">
        Impossible de charger le suivi des cohortes.
      </div>
    );
  }

  const kpis = [
    { label: "Cohortes suivies", value: String(data.cohorts.length) },
    { label: "Apprenants", value: String(data.totalLearners) },
    { label: "À relancer", value: String(data.followUpsTotal) },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink-secondary">
          {segmentHelp("ACTIVE", data.activeHours, data.slowingDays)} {segmentHelp("DROPPED", data.activeHours, data.slowingDays)}
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            checked={includeEnded}
            onChange={(e) => onIncludeEndedChange(e.target.checked)}
            className="h-[18px] w-[18px] accent-[#1A3A5B]"
          />
          Inclure les cohortes terminées
        </label>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} radius="stat" className="flex flex-col gap-2 border border-[#E7E0D4] p-5">
            <span className="text-sm text-ink-secondary">{k.label}</span>
            <span className="font-heading text-[1.875rem] font-extrabold text-navy">{k.value}</span>
          </Card>
        ))}
      </div>

      {data.cohorts.length === 0 ? (
        <Card radius="stat" className="border border-[#E7E0D4] p-5">
          <EmptyNote>Aucune cohorte en cours avec des apprenants inscrits.</EmptyNote>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {paged.items.map((c) => <CohortCard key={c.sessionId} cohort={c} />)}
          </div>
          <Pager {...paged.pager} />
        </div>
      )}

      <Card radius="stat" className="flex flex-col gap-3 border border-[#E7E0D4] p-5 lg:p-6">
        <h2 className="font-heading text-xl font-bold text-navy">À relancer en priorité</h2>
        {data.followUps.length === 0 ? (
          <p className="text-sm text-ink-secondary">Personne à relancer pour l'instant.</p>
        ) : (
          <>
            <ul className="flex flex-col">{data.followUps.map((f) => <FollowUpRow key={`${f.sessionId}-${f.learnerId}`} f={f} />)}</ul>
            {data.followUpsTotal > data.followUps.length && (
              <p className="text-xs text-ink-secondary">
                … et {data.followUpsTotal - data.followUps.length} autre(s) : ouvrez la cohorte pour les voir tous.
              </p>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
