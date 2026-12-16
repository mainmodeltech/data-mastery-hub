/**
 * AdminSessionSuivi.tsx — Lot 6 (docs/design/screens/app/App-Admin-Session.dc.html) + suivi des apprenants (S2)
 * Route : /admin/sessions/:id  (onglet et filtre dans l'adresse : ?onglet=apprenants&situation=DROPPED)
 *
 * Suivi d'une session en six onglets : vue d'ensemble (où en est la cohorte, qui relancer), apprenants
 * (dernier passage, progression, quiz, projet, certificat), contenu (leçon par leçon), quiz, travaux à rendre et lives.
 * Actions réelles : appel, export CSV, ajout d'un apprenant (candidature manuelle rattachée à la session),
 * message aux apprenants, délivrance de certificats (dérogation motivée pour les administrateurs),
 * correction du projet final, réponse aux questions des leçons et affectation du formateur.
 * La fiche détaillée d'un apprenant est dans AdminLearnerProgress (/admin/sessions/:id/apprenants/:learnerId).
 */
import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button, Card } from "@/components/shared";
import { ManualRegistrationDialog } from "@/components/admin/ManualRegistrationDialog";
import {
  IssueCertificatesDialog, LearnerQuizzesDialog, ProjectReviewDialog, SessionMessageDialog,
} from "@/components/admin/SessionActions";
import { ContentTab } from "@/components/admin/suivi/ContentTab";
import { LearnersTab } from "@/components/admin/suivi/LearnersTab";
import { AssignmentsTab } from "@/components/admin/suivi/AssignmentsTab";
import { LivesTab } from "@/components/admin/suivi/LivesTab";
import { OverviewTab } from "@/components/admin/suivi/OverviewTab";
import { QuizTab } from "@/components/admin/suivi/QuizTab";
import { DemoDataBanner } from "@/components/learner/LearnerShell";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EVALUATION_KEYS, useSaveAttendance, useSessionTracking } from "@/hooks/useEvaluations";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { SEGMENT_ORDER, segmentCounts, type SegmentFilter } from "@/lib/tracking";
import type { LearnerSegment, SessionTracking, TrackedLearner } from "@/types/evaluation.type";

const TABS = [
  { value: "vue", label: "Vue d'ensemble" },
  { value: "apprenants", label: "Apprenants" },
  { value: "contenu", label: "Contenu" },
  { value: "quiz", label: "Quiz" },
  { value: "travaux", label: "Travaux" },
  { value: "lives", label: "Lives" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

function parseTab(raw: string | null): TabValue {
  return TABS.some((t) => t.value === raw) ? (raw as TabValue) : "vue";
}

function parseSegment(raw: string | null): SegmentFilter {
  if (raw === "TO_FOLLOW") return raw;
  return SEGMENT_ORDER.includes(raw as LearnerSegment) ? (raw as LearnerSegment) : "ALL";
}

function AttendanceDialog({
  open, onOpenChange, tracking, sessionId,
}: { open: boolean; onOpenChange: (o: boolean) => void; tracking: SessionTracking; sessionId: string }) {
  const { toast } = useToast();
  const save = useSaveAttendance(sessionId);
  const defaultLive = tracking.lives.find((l) => l.status === "UPCOMING") ?? tracking.lives[tracking.lives.length - 1];
  const [liveId, setLiveId] = useState(defaultLive?.id ?? "");
  const live = tracking.lives.find((l) => l.id === liveId);
  const [present, setPresent] = useState<Set<string>>(new Set(live?.presentLearnerIds ?? []));

  const selectLive = (id: string) => {
    setLiveId(id);
    setPresent(new Set(tracking.lives.find((l) => l.id === id)?.presentLearnerIds ?? []));
  };

  const toggle = (id: string) =>
    setPresent((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const handleSave = async () => {
    if (!live) return;
    try {
      await save.mutateAsync({ liveId: live.id, update: { presentLearnerIds: Array.from(present) } });
      toast({ title: "Appel enregistré", description: `${live.title} · ${present.size}/${tracking.learners.length} présents` });
      onOpenChange(false);
    } catch {
      toast({ title: "Appel non enregistré", description: "Réessayez dans un instant.", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">Faire l'appel</DialogTitle>
          <DialogDescription className="text-ink-secondary">Cochez les apprenants présents à la séance.</DialogDescription>
        </DialogHeader>

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
          Séance
          <select
            value={liveId}
            onChange={(e) => selectLive(e.target.value)}
            className="rounded-[10px] border border-[#D6CEC0] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-navy"
          >
            {tracking.lives.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
          </select>
        </label>

        <fieldset className="flex max-h-72 flex-col gap-1 overflow-y-auto">
          <legend className="sr-only">Présents</legend>
          {tracking.learners.map((l) => (
            <label key={l.learnerId} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-app-bg">
              <input
                type="checkbox"
                checked={present.has(l.learnerId)}
                onChange={() => toggle(l.learnerId)}
                className="h-[18px] w-[18px] accent-[#1A3A5B]"
              />
              {l.name}
            </label>
          ))}
        </fieldset>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-ink-secondary">{present.size} / {tracking.learners.length} présents</span>
          <Button type="button" variant="navy" shape="rounded" disabled={save.isPending || !live} onClick={() => void handleSave()}>
            {save.isPending ? <Loader2 className="animate-spin" /> : <><Check />Enregistrer</>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminSessionSuivi() {
  const { id } = useParams<{ id: string }>();
  const { can } = useAuth();
  // Le programme de la formation n'est ouvert qu'à qui peut le modifier (403 pour un formateur)
  const canOpenProgram = can("PROGRAM_MANAGE");
  const { data: result, isLoading, isError } = useSessionTracking(id);
  const tracking = result?.data;
  const [params, setParams] = useSearchParams();
  const tab = parseTab(params.get("onglet"));
  const segment = parseSegment(params.get("situation"));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  const [reviewing, setReviewing] = useState<TrackedLearner | null>(null);
  const [quizzesOf, setQuizzesOf] = useState<TrackedLearner | null>(null);
  const qc = useQueryClient();
  const canForce = can("CERTIFICATES_OVERRIDE");          // délivrer un certificat par dérogation
  const canAddLearner = can("ENROLLMENTS_MANAGE");
  const canAssignTrainer = can("SESSIONS_ASSIGN");
  const canReviewAssignments = can("SESSIONS_TRACK");

  // Les données de démonstration n'ont pas de parcours détaillé : pas de lien vers une fiche qui n'existerait pas
  const learnerHref = useMemo(
    () => (id && !result?.demo ? (learnerId: string) => `/admin/sessions/${id}/apprenants/${learnerId}` : null),
    [id, result?.demo],
  );

  const kpis = useMemo(() => {
    if (!tracking) return [];
    const n = tracking.learners.length;
    const counts = segmentCounts(tracking.learners);
    const avg = n === 0 ? 0 : Math.round(tracking.learners.reduce((a, l) => a + l.progressPercent, 0) / n);
    return [
      { label: "Inscrits", value: `${n} / ${tracking.capacity}` },
      { label: "Actifs", value: `${counts.ACTIVE} / ${n}` },
      { label: "Progression moyenne", value: `${avg} %` },
      { label: "À relancer", value: String(counts.SLOWING + counts.DROPPED + counts.NOT_STARTED) },
      { label: "Projets à corriger", value: String(tracking.learners.filter((l) => l.project === "SUBMITTED").length) },
      { label: "Certificats à valider", value: String(tracking.learners.filter((l) => l.certificate === "TO_VALIDATE").length) },
    ];
  }, [tracking]);

  const toggle = (learnerId: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(learnerId)) next.delete(learnerId); else next.add(learnerId);
      return next;
    });

  const goTo = (nextTab: TabValue, nextSegment: SegmentFilter = "ALL") =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextTab === "vue") next.delete("onglet"); else next.set("onglet", nextTab);
      if (nextSegment === "ALL") next.delete("situation"); else next.set("situation", nextSegment);
      next.delete("quiz");
      next.delete("vue");
      return next;
    }, { replace: true });

  return (
    <AdminLayout
      title={tracking?.sessionName ?? "Suivi de session"}
      description={tracking ? `Sessions / ${tracking.formationTitle}` : undefined}
      actions={
        tracking?.formationId && canOpenProgram ? (
          <Button asChild variant="outline" shape="rounded" size="sm" className="hidden sm:inline-flex">
            <Link to={`/admin/formations/${tracking.formationId}`}>Ouvrir la vue formateur</Link>
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-6">
        {result?.demo && <DemoDataBanner />}
        {isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" />}
        {isError && (
          <div role="alert" className="rounded-card bg-error-bg px-5 py-4 text-sm text-error">
            Impossible de charger le suivi de cette session.
          </div>
        )}

        {tracking && id && (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
              {kpis.map((k) => (
                <Card key={k.label} radius="stat" className="flex flex-col gap-2 border border-[#E7E0D4] p-5">
                  <span className="text-sm text-ink-secondary">{k.label}</span>
                  <span className="font-heading text-[1.875rem] font-extrabold text-navy">{k.value}</span>
                </Card>
              ))}
            </div>

            <Tabs value={tab} onValueChange={(v) => goTo(parseTab(v), v === "apprenants" ? segment : "ALL")} className="flex flex-col gap-5">
              <TabsList aria-label="Sections du suivi" className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl bg-[#ECE6DB] p-1">
                {TABS.map((t) => (
                  <TabsTrigger
                    key={t.value}
                    value={t.value}
                    className="rounded-[10px] px-4 py-2 text-sm font-semibold text-ink-secondary data-[state=active]:bg-white data-[state=active]:text-navy"
                  >
                    {t.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="vue" className="mt-0">
                <OverviewTab
                  tracking={tracking}
                  sessionId={id}
                  canAssignTrainer={canAssignTrainer}
                  learnerHref={learnerHref}
                  onPickSegment={(s) => goTo("apprenants", s)}
                />
              </TabsContent>
              <TabsContent value="apprenants" className="mt-0">
                <LearnersTab
                  tracking={tracking}
                  segment={segment}
                  onSegmentChange={(s) => goTo("apprenants", s)}
                  selected={selected}
                  onToggle={toggle}
                  onSelectionClear={() => setSelected(new Set())}
                  learnerHref={learnerHref}
                  canAddLearner={canAddLearner}
                  onAdd={() => setAddOpen(true)}
                  onMessage={() => setMessageOpen(true)}
                  onIssue={() => setIssueOpen(true)}
                  onReview={setReviewing}
                  onQuizzes={setQuizzesOf}
                />
              </TabsContent>
              <TabsContent value="contenu" className="mt-0"><ContentTab tracking={tracking} /></TabsContent>
              <TabsContent value="quiz" className="mt-0"><QuizTab tracking={tracking} sessionId={learnerHref ? id : undefined} /></TabsContent>
              <TabsContent value="travaux" className="mt-0">
                {learnerHref ? <AssignmentsTab sessionId={id} canReview={canReviewAssignments} /> : <p className="px-1 py-6 text-sm text-ink-secondary">Les travaux ne sont pas disponibles avec les données de démonstration.</p>}
              </TabsContent>
              <TabsContent value="lives" className="mt-0">
                <LivesTab tracking={tracking} onTakeAttendance={() => setAttendanceOpen(true)} />
              </TabsContent>
            </Tabs>

            {addOpen && <ManualRegistrationDialog presetFormationId={tracking.formationId ?? undefined} presetSessionId={id} onClose={() => setAddOpen(false)} />}
            {messageOpen && (
              <SessionMessageDialog
                sessionId={id}
                recipients={tracking.learners.filter((l) => selected.has(l.learnerId))}
                totalLearners={tracking.learners.length}
                onClose={() => setMessageOpen(false)}
              />
            )}
            {issueOpen && (
              <IssueCertificatesDialog
                sessionId={id}
                learners={tracking.learners.filter((l) => selected.has(l.learnerId))}
                canForce={canForce}
                onClose={() => setIssueOpen(false)}
                onDone={() => qc.invalidateQueries({ queryKey: EVALUATION_KEYS.tracking(id) })}
              />
            )}
            {reviewing && <ProjectReviewDialog sessionId={id} learner={reviewing} onClose={() => setReviewing(null)} />}
            {quizzesOf && <LearnerQuizzesDialog sessionId={id} learner={quizzesOf} onClose={() => setQuizzesOf(null)} />}

            {attendanceOpen && (
              <AttendanceDialog open={attendanceOpen} onOpenChange={setAttendanceOpen} tracking={tracking} sessionId={id} />
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
