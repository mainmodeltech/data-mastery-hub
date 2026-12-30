/**
 * Onglet « Apprenants » : la liste de la cohorte avec dernier passage, segment, progression, quiz, projet et certificat.
 * La sélection et les actions (message, certificat, correction) restent gérées par la page parente.
 */
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Download, MessageCircle, Plus, Search } from "lucide-react";

import { Pager } from "@/components/admin/AdminKit";
import { Button, Card, Pill } from "@/components/shared";
import { usePagination } from "@/hooks/usePagination";
import { cn } from "@/lib/utils";
import { csvRow, downloadCsv } from "@/lib/csv";
import {
  SEGMENT_LABELS, SEGMENT_ORDER, filterLearners, lastSeenLabel, segmentCounts, sortLearners,
  type LearnerSort, type SegmentFilter,
} from "@/lib/tracking";
import {
  CERTIFICATE_STATUS_LABELS, PROJECT_STATUS_LABELS,
  type CertificateTrackingStatus, type ProjectStatus, type SessionTracking, type TrackedLearner,
} from "@/types/evaluation.type";
import { Avatar, ProgressBar, SegmentPill } from "./shared";
import { formatDateTime } from "./format";

const ROW_GRID =
  "lg:grid lg:grid-cols-[28px_minmax(0,1.7fr)_minmax(0,1.05fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-3";

const PROJECT_PILL: Record<ProjectStatus, "success" | "warning" | "error"> = {
  VALIDATED: "success",
  SUBMITTED: "warning",
  CHANGES_REQUESTED: "warning",
  NOT_STARTED: "error",
};

const CERT_PILL: Record<CertificateTrackingStatus, "success" | "neutral" | "error" | "info" | "warning"> = {
  READY: "success",
  TO_VALIDATE: "warning",
  PENDING: "neutral",
  AT_RISK: "error",
  ISSUED: "info",
};

const SORTS: { value: LearnerSort; label: string }[] = [
  { value: "ATTENTION", label: "À relancer d'abord" },
  { value: "LAST_SEEN", label: "Vus récemment" },
  { value: "PROGRESS", label: "Progression croissante" },
  { value: "NAME", label: "Nom" },
];

function exportCsv(tracking: SessionTracking) {
  const header = [
    "Apprenant", "Profil", "Situation", "Dernier passage", "Jours actifs", "Progression (%)", "Leçons terminées", "Leçons total",
    "Moyenne quiz (%)", "Quiz réussis", "Quiz total", "Lives présents", "Lives avec appel", "Projet final", "Certificat",
  ];
  const rows = tracking.learners.map((l) => [
    l.name, l.subtitle ?? "", SEGMENT_LABELS[l.segment], l.lastActivityAt ? formatDateTime(l.lastActivityAt) : "Jamais vu",
    l.activeDays, l.progressPercent, l.lessonsCompleted, l.lessonsTotal,
    l.quizAverage ?? "", l.quizPassed, l.quizTotal, l.livesPresent, l.livesTotal,
    PROJECT_STATUS_LABELS[l.project], CERTIFICATE_STATUS_LABELS[l.certificate],
  ]);
  downloadCsv(
    `suivi-${tracking.sessionName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`,
    [header, ...rows].map(csvRow),
  );
}

function LearnerRow({
  l, href, selected, onToggle, onReview, onQuizzes,
}: {
  l: TrackedLearner; href: string | null; selected: boolean; onToggle: () => void; onReview: () => void; onQuizzes: () => void;
}) {
  const identity = (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar name={l.name} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-bold">{l.name}</span>
        <span className="truncate text-xs text-ink-secondary">{l.subtitle}</span>
      </span>
    </span>
  );
  return (
    <div className={cn("flex flex-col gap-3 border-b border-[#E7E0D4] px-4 py-4 text-sm lg:py-3.5", ROW_GRID)}>
      <span className="flex items-center gap-3">
        <input
          type="checkbox"
          aria-label={`Sélectionner ${l.name}`}
          checked={selected}
          onChange={onToggle}
          className="h-[18px] w-[18px] accent-[#1A3A5B]"
        />
        <span className="min-w-0 lg:hidden">{href ? <Link to={href}>{identity}</Link> : identity}</span>
      </span>
      <span className="hidden min-w-0 lg:block">
        {href ? <Link to={href} className="hover:underline" aria-label={`Parcours de ${l.name}`}>{identity}</Link> : identity}
      </span>
      <span className="flex flex-col items-start gap-1">
        <SegmentPill segment={l.segment} />
        <span className="text-xs text-ink-secondary" title={l.lastActivityAt ? formatDateTime(l.lastActivityAt) : undefined}>
          {lastSeenLabel(l.lastActivityAt)}{l.activeDays > 0 ? ` · ${l.activeDays} j actif${l.activeDays > 1 ? "s" : ""}` : ""}
        </span>
      </span>
      <span className="flex flex-col gap-1.5">
        <ProgressBar percent={l.progressPercent} label={`Progression de ${l.name}`} />
        <span className="text-xs text-ink-secondary">
          {l.progressPercent} % · {l.lessonsCompleted}/{l.lessonsTotal} leçons
        </span>
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-x-2 font-semibold">
          <span><span className="font-normal text-ink-secondary lg:hidden">Quiz : </span>{l.quizPassed}/{l.quizTotal}</span>
          {l.quizTotal > 0 && (
            <button type="button" onClick={onQuizzes} className="text-xs font-semibold text-navy underline underline-offset-2 hover:text-cta" aria-label={`Quiz de ${l.name}`}>Gérer</button>
          )}
        </span>
        {l.quizAverage != null && <span className="whitespace-nowrap text-xs text-ink-secondary">moy. {l.quizAverage} %</span>}
      </span>
      <span className="flex flex-wrap items-center gap-2">
        <Pill variant={PROJECT_PILL[l.project]}>{PROJECT_STATUS_LABELS[l.project]}</Pill>
        {(l.project === "SUBMITTED" || l.project === "CHANGES_REQUESTED") && (
          <button type="button" onClick={onReview} className="text-xs font-semibold text-navy underline underline-offset-2 hover:text-cta">Corriger</button>
        )}
      </span>
      <span><Pill variant={CERT_PILL[l.certificate]}>{CERTIFICATE_STATUS_LABELS[l.certificate]}</Pill></span>
    </div>
  );
}

export function LearnersTab({
  tracking, segment, onSegmentChange, selected, onToggle, onSelectionClear, learnerHref,
  canAddLearner, onAdd, onMessage, onIssue, onReview, onQuizzes,
}: {
  tracking: SessionTracking;
  segment: SegmentFilter;
  onSegmentChange: (segment: SegmentFilter) => void;
  selected: Set<string>;
  onToggle: (learnerId: string) => void;
  onSelectionClear: () => void;
  learnerHref: ((learnerId: string) => string) | null;
  canAddLearner: boolean;
  onAdd: () => void;
  onMessage: () => void;
  onIssue: () => void;
  onReview: (l: TrackedLearner) => void;
  onQuizzes: (l: TrackedLearner) => void;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<LearnerSort>("ATTENTION");
  const counts = useMemo(() => segmentCounts(tracking.learners), [tracking.learners]);
  const toFollow = counts.SLOWING + counts.DROPPED + counts.NOT_STARTED;

  const visible = useMemo(
    () => sortLearners(filterLearners(tracking.learners, segment, query), sort),
    [tracking.learners, segment, query, sort],
  );

  const paged = usePagination(visible, { resetKey: `${segment}|${query}|${sort}`, remember: `suivi:${tracking.sessionId}` });

  const chips: { value: SegmentFilter; label: string; count: number }[] = [
    { value: "ALL", label: "Tous", count: tracking.learners.length },
    { value: "TO_FOLLOW", label: "À suivre", count: toFollow },
    ...SEGMENT_ORDER.map((s) => ({ value: s as SegmentFilter, label: SEGMENT_LABELS[s], count: counts[s] })),
  ];

  return (
    <Card radius="stat" className="flex min-w-0 flex-col gap-4 border border-[#E7E0D4] p-5 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-navy">
          Apprenants ({visible.length === tracking.learners.length ? tracking.learners.length : `${visible.length} sur ${tracking.learners.length}`})
        </h2>
        <div className="flex flex-wrap gap-2.5">
          <Button type="button" variant="outline" shape="rounded" size="sm" onClick={() => exportCsv(tracking)}>
            <Download />Exporter CSV
          </Button>
          <Button type="button" variant="outline" shape="rounded" size="sm" disabled={tracking.learners.length === 0} onClick={() => { onSelectionClear(); onMessage(); }}>
            <MessageCircle />Écrire à la session
          </Button>
          {canAddLearner && (
            <Button type="button" variant="navy" shape="rounded" size="sm" onClick={onAdd}>
              <Plus />Ajouter un apprenant
            </Button>
          )}
        </div>
      </div>

      <div role="group" aria-label="Filtrer par situation" className="flex flex-wrap gap-2">
        {chips.filter((c) => c.count > 0 || c.value === "ALL" || c.value === segment).map((c) => (
          <button
            key={c.value}
            type="button"
            aria-pressed={segment === c.value}
            onClick={() => onSegmentChange(c.value)}
            className={cn(
              "rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy",
              segment === c.value ? "border-navy bg-navy text-white" : "border-[#D6CEC0] bg-white text-ink hover:bg-app-bg",
            )}
          >
            {c.label} <span className={segment === c.value ? "text-white/80" : "text-ink-secondary"}>{c.count}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative flex min-w-[14rem] flex-1 items-center">
          <span className="sr-only">Rechercher un apprenant</span>
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-secondary" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un nom, un poste, une entreprise"
            className="w-full rounded-[10px] border border-[#D6CEC0] bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-navy"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-secondary">
          Trier par
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as LearnerSort)}
            className="rounded-[10px] border border-[#D6CEC0] bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-navy"
          >
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-info-bg px-4 py-3">
          <span className="flex-1 font-bold text-navy">
            {selected.size} apprenant{selected.size > 1 ? "s" : ""} sélectionné{selected.size > 1 ? "s" : ""}
          </span>
          <Button type="button" variant="outline" shape="rounded" size="sm" onClick={onMessage}>
            <MessageCircle />Envoyer un message
          </Button>
          <Button type="button" variant="navy" shape="rounded" size="sm" onClick={onIssue}>
            <Award />Délivrer le certificat
          </Button>
        </div>
      )}

      <div className="flex flex-col">
        <div className={cn("hidden rounded-[10px] bg-app-bg px-4 py-3 text-xs font-bold tracking-[0.8px] text-ink-secondary", ROW_GRID)}>
          <span /><span>APPRENANT</span><span>SITUATION</span><span>PROGRESSION</span><span>QUIZ</span><span>PROJET FINAL</span><span>CERTIFICAT</span>
        </div>
        {tracking.learners.length === 0 && (
          <p className="px-4 py-6 text-sm text-ink-secondary">Aucun apprenant inscrit à cette session pour le moment.</p>
        )}
        {tracking.learners.length > 0 && visible.length === 0 && (
          <p className="px-4 py-6 text-sm text-ink-secondary">Aucun apprenant ne correspond à ce filtre.</p>
        )}
        {paged.items.map((l) => (
          <LearnerRow
            key={l.learnerId}
            l={l}
            href={learnerHref?.(l.learnerId) ?? null}
            selected={selected.has(l.learnerId)}
            onToggle={() => onToggle(l.learnerId)}
            onReview={() => onReview(l)}
            onQuizzes={() => onQuizzes(l)}
          />
        ))}
      </div>

      {visible.length > 0 && <Pager {...paged.pager} />}
    </Card>
  );
}
