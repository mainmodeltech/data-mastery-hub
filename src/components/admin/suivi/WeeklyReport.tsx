/**
 * Onglet « Rapport hebdomadaire » de /admin/suivi : l'activité d'une semaine (lundi → dimanche), cohorte par cohorte,
 * avec la tendance sur la semaine d'avant et l'export du rapport en PDF ou en CSV.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";

import { Button, Card, Pill } from "@/components/shared";
import { useToast } from "@/hooks/use-toast";
import { useTrackingDigest } from "@/hooks/useTracking";
import { saveBlob } from "@/lib/download";
import { canGoNext, isCurrentWeek, periodLabel, shiftWeek, todayIso, trend, type Trend } from "@/lib/trackingReport";
import { trackingService } from "@/services/trackingService";
import type { DigestExport, TrackingDigest } from "@/types/tracking.type";
import { EmptyNote } from "./shared";
import { FollowUpRow } from "./CohortsOverview";

const EXPORTS: { kind: DigestExport; label: string; file: (from: string) => string }[] = [
  { kind: "pdf", label: "Rapport PDF", file: (from) => `suivi-apprenants-${from}.pdf` },
  { kind: "cohortes", label: "CSV par cohorte", file: (from) => `suivi-cohortes-${from}.csv` },
  { kind: "relances", label: "CSV à relancer", file: (from) => `suivi-relances-${from}.csv` },
];

function TrendNote({ value }: { value: Trend }) {
  const Icon = value.direction === "up" ? ArrowUpRight : value.direction === "down" ? ArrowDownRight : ArrowRight;
  return (
    <span className="flex items-center gap-1 text-xs text-ink-secondary">
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      <span className="font-semibold text-ink">{value.label}</span> vs semaine précédente
    </span>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note?: React.ReactNode }) {
  return (
    <Card radius="stat" className="flex flex-col gap-2 border border-[#E7E0D4] p-5">
      <span className="text-sm text-ink-secondary">{label}</span>
      <span className="font-heading text-[1.875rem] font-extrabold text-navy">{value}</span>
      {note}
    </Card>
  );
}

function cohortName(c: { formationTitle: string; sessionName: string | null }): string {
  return c.sessionName ? `${c.formationTitle} · ${c.sessionName}` : c.formationTitle;
}

function ReportBody({ digest }: { digest: TrackingDigest }) {
  const withFollowUps = digest.cohorts.filter((w) => w.followUps.length > 0);
  return (
    <>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi
          label="Connectés dans la semaine"
          value={`${digest.seen} / ${digest.totalLearners}`}
          note={<TrendNote value={trend(digest.seen, digest.seenPrevious)} />}
        />
        <Kpi
          label="Leçons terminées"
          value={String(digest.lessonsCompleted)}
          note={<TrendNote value={trend(digest.lessonsCompleted, digest.lessonsCompletedPrevious)} />}
        />
        <Kpi
          label="Quiz réussis"
          value={`${digest.quizPassed} / ${digest.quizAttempts}`}
          note={<span className="text-xs text-ink-secondary">{digest.started} apprenant{digest.started > 1 ? "s ont" : " a"} démarré</span>}
        />
        <Kpi label="À relancer" value={String(digest.toFollow)} note={<span className="text-xs text-ink-secondary">à ce jour, toutes cohortes</span>} />
      </div>

      <Card radius="stat" className="border border-[#E7E0D4] p-5 lg:p-6">
        <h2 className="mb-3 font-heading text-xl font-bold text-navy">Par cohorte</h2>
        {digest.cohorts.length === 0 ? (
          <EmptyNote>Aucune cohorte en cours sur cette période.</EmptyNote>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7E0D4] text-xs text-ink-secondary">
                  <th scope="col" className="py-2 pr-3 font-semibold">Cohorte</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">Apprenants</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">Connectés</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">Leçons terminées</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">Quiz réussis</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">Progression</th>
                  <th scope="col" className="py-2 pl-3 text-center font-semibold">À relancer</th>
                </tr>
              </thead>
              <tbody>
                {digest.cohorts.map((w) => (
                  <tr key={w.cohort.sessionId} className="border-b border-[#E7E0D4] last:border-b-0">
                    <th scope="row" className="py-3 pr-3 font-semibold text-ink">
                      <Link to={`/admin/sessions/${w.cohort.sessionId}`} className="hover:underline">{cohortName(w.cohort)}</Link>
                    </th>
                    <td className="px-3 py-3 text-center">{w.cohort.learners}</td>
                    <td className="px-3 py-3 text-center">{w.seen}</td>
                    <td className="px-3 py-3 text-center">{w.lessonsCompleted}</td>
                    <td className="px-3 py-3 text-center">{w.quizPassed} / {w.quizAttempts}</td>
                    <td className="px-3 py-3 text-center">{w.cohort.averageProgress} %</td>
                    <td className="py-3 pl-3 text-center font-semibold">{w.cohort.toFollow}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {withFollowUps.map((w) => (
        <Card key={w.cohort.sessionId} radius="stat" className="flex flex-col gap-2 border border-[#E7E0D4] p-5 lg:p-6">
          <h2 className="font-heading text-lg font-bold text-navy">À relancer · {cohortName(w.cohort)}</h2>
          <ul className="flex flex-col">{w.followUps.map((f) => <FollowUpRow key={f.learnerId} f={f} />)}</ul>
          {w.cohort.toFollow > w.followUps.length && (
            <p className="text-xs text-ink-secondary">… et {w.cohort.toFollow - w.followUps.length} autre(s) dans la cohorte.</p>
          )}
        </Card>
      ))}
    </>
  );
}

export function WeeklyReport({ from, onFromChange }: { from: string | undefined; onFromChange: (from: string) => void }) {
  const { data, isLoading, isError } = useTrackingDigest(from);
  const { toast } = useToast();
  const [exporting, setExporting] = useState<DigestExport | null>(null);
  const today = todayIso();

  const exportAs = async (kind: DigestExport, file: string) => {
    if (!data) return;
    setExporting(kind);
    try {
      saveBlob(await trackingService.downloadDigest(kind, data.from, data.to), file);
    } catch {
      toast({ title: "Export impossible", description: "Réessayez dans un instant.", variant: "destructive" });
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button" variant="outline" shape="rounded" size="sm" aria-label="Semaine précédente" disabled={!data}
            onClick={() => data && onFromChange(shiftWeek(data.from, -1))}
          >
            <ChevronLeft />
          </Button>
          <div className="flex min-w-[13rem] flex-col items-center" aria-live="polite">
            <span className="font-heading text-lg font-bold text-navy">{data ? periodLabel(data.from, data.to) : "…"}</span>
            {data && isCurrentWeek(data.from, today) && <Pill variant="warning">Semaine en cours : chiffres partiels</Pill>}
          </div>
          <Button
            type="button" variant="outline" shape="rounded" size="sm" aria-label="Semaine suivante"
            disabled={!data || !canGoNext(data.from, today)}
            onClick={() => data && onFromChange(shiftWeek(data.from, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {EXPORTS.map((e) => (
            <Button
              key={e.kind} type="button" variant="outline" shape="rounded" size="sm" disabled={!data || exporting !== null}
              onClick={() => data && void exportAs(e.kind, e.file(data.from))}
            >
              {exporting === e.kind ? <Loader2 className="animate-spin" /> : <Download />}{e.label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" />}
      {isError && (
        <div role="alert" className="rounded-card bg-error-bg px-5 py-4 text-sm text-error">
          Impossible de charger le rapport de cette semaine.
        </div>
      )}
      {data && <ReportBody digest={data} />}
    </div>
  );
}
