/**
 * AdminLearnerProgress.tsx — fiche de suivi d'un apprenant dans une session (S2)
 * Route : /admin/sessions/:id/apprenants/:learnerId
 *
 * Répond à « où en est cet apprenant ? » : dernier passage, progression module par module, leçon par leçon,
 * tentatives aux quiz, présence aux lives, projet final et conditions du certificat.
 * Lecture seule : les actions (message, correction, certificat) restent sur la page de la session.
 * Aucun contact (e-mail, téléphone) n'est affiché ici.
 */
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, CircleDashed, ClipboardCheck, FileText, HelpCircle, Loader2, PlayCircle, Radio, Video, X } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { QuizAnswersDialog } from "@/components/admin/suivi/QuizAnswersDialog";
import { Avatar, ProgressBar, SegmentPill } from "@/components/admin/suivi/shared";
import { formatDate, formatDateTime } from "@/components/admin/suivi/format";
import { Button, Card, Pill } from "@/components/shared";
import { errorMessage } from "@/components/admin/AdminKit";
import { useLearnerProgress, useSessionTracking } from "@/hooks/useEvaluations";
import { activityGrid, lastSeenLabel, secondsLabel, segmentHelp } from "@/lib/tracking";
import { cn } from "@/lib/utils";
import {
  CERTIFICATE_STATUS_LABELS, PROJECT_STATUS_LABELS,
  type CertificateTrackingStatus, type LearnerProgress, type LessonProgressItem, type LessonProgressState, type ProjectStatus,
} from "@/types/evaluation.type";

const STATE_LABELS: Record<LessonProgressState, string> = {
  NOT_SEEN: "Pas ouverte",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
};

const TYPE_ICONS: Record<LessonProgressItem["type"], typeof Video> = {
  VIDEO: Video, RESOURCE: FileText, LIVE: Radio, QUIZ: HelpCircle, ASSIGNMENT: ClipboardCheck,
};

const PROJECT_TONE: Record<ProjectStatus, "success" | "warning" | "error"> = {
  VALIDATED: "success", SUBMITTED: "warning", CHANGES_REQUESTED: "warning", NOT_STARTED: "error",
};

const CERT_TONE: Record<CertificateTrackingStatus, "success" | "neutral" | "error" | "info" | "warning"> = {
  READY: "success", TO_VALIDATE: "warning", PENDING: "neutral", AT_RISK: "error", ISSUED: "info",
};

/** Date du jour (aaaa-mm-jj) : le serveur journalise les jours d'activité dans le fuseau de l'équipe. */
function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function StateIcon({ state }: { state: LessonProgressState }) {
  if (state === "DONE") return <Check className="h-4 w-4 text-[#1F6B4F]" aria-hidden="true" />;
  if (state === "IN_PROGRESS") return <PlayCircle className="h-4 w-4 text-[#8A5A00]" aria-hidden="true" />;
  return <CircleDashed className="h-4 w-4 text-[#9A9183]" aria-hidden="true" />;
}

function LessonDetail({ lesson }: { lesson: LessonProgressItem }) {
  const bits: string[] = [];
  if (lesson.type === "VIDEO" && lesson.state === "IN_PROGRESS" && lesson.positionSeconds > 0) {
    bits.push(`arrêtée à ${secondsLabel(lesson.positionSeconds)}${lesson.durationSeconds ? ` sur ${secondsLabel(lesson.durationSeconds)}` : ""}`);
  }
  if (lesson.completedAt) bits.push(`terminée le ${formatDateTime(lesson.completedAt)}`);
  else if (lesson.startedAt) bits.push(`ouverte le ${formatDateTime(lesson.startedAt)}`);
  if (lesson.type === "LIVE") {
    if (lesson.liveAt) bits.push(formatDateTime(lesson.liveAt));
  }
  return bits.length > 0 ? <span className="text-xs text-ink-secondary">{bits.join(" · ")}</span> : null;
}

function LessonRow({ lesson, onShowAnswers }: { lesson: LessonProgressItem; onShowAnswers?: (lesson: LessonProgressItem) => void }) {
  const Icon = TYPE_ICONS[lesson.type];
  const quiz = lesson.quiz;
  return (
    <li className="flex flex-col gap-2 border-b border-[#E7E0D4] py-3 text-sm last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2.5">
          <StateIcon state={lesson.state} />
          <Icon className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-semibold text-ink">{lesson.title}</span>
            <LessonDetail lesson={lesson} />
          </span>
        </span>
        <span className="flex items-center gap-2">
          {lesson.type === "LIVE" && lesson.present != null && (
            <Pill variant={lesson.present ? "success" : "warning"}>
              {lesson.present ? <Check className="h-3 w-3" aria-hidden="true" /> : <X className="h-3 w-3" aria-hidden="true" />}
              {lesson.present ? "Présent" : "Absent"}
            </Pill>
          )}
          {lesson.type === "LIVE" && lesson.present == null && <Pill variant="neutral">Appel pas fait</Pill>}
          {quiz?.bestScore != null && (
            <Pill variant={quiz.bestScore >= quiz.passThreshold ? "success" : "warning"}>Meilleure note {quiz.bestScore} %</Pill>
          )}
          {lesson.type !== "LIVE" && <span className="text-xs text-ink-secondary">{STATE_LABELS[lesson.state]}</span>}
        </span>
      </div>
      {quiz && quiz.attempts.length > 0 && (
        <ul className="ml-9 flex flex-col gap-1 rounded-xl bg-app-bg px-4 py-2.5 text-xs text-ink-secondary" aria-label={`Tentatives : ${lesson.title}`}>
          {quiz.attempts.map((a) => (
            <li key={a.number} className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Tentative {a.number} · {a.submittedAt ? formatDateTime(a.submittedAt) : "non rendue"}
                {a.durationMinutes != null ? ` · ${a.durationMinutes} min` : ""}
              </span>
              <span className="font-semibold text-ink">
                {a.score == null ? "—" : `${a.score} %`}{a.passed != null ? (a.passed ? " · réussie" : " · échouée") : ""}
              </span>
            </li>
          ))}
          {onShowAnswers && (
            <li className="pt-1">
              <Button type="button" variant="outline" shape="rounded" size="sm" onClick={() => onShowAnswers(lesson)}>
                Voir les réponses question par question
              </Button>
            </li>
          )}
          <li className="text-ink-secondary">
            Seuil {quiz.passThreshold} % · {quiz.maxAttempts == null ? "tentatives illimitées" : `${quiz.maxAttempts} tentative${quiz.maxAttempts > 1 ? "s" : ""} prévue${quiz.maxAttempts > 1 ? "s" : ""}`}
          </li>
        </ul>
      )}
    </li>
  );
}

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card radius="stat" className="flex flex-col gap-1.5 border border-[#E7E0D4] p-4">
      <span className="text-sm text-ink-secondary">{label}</span>
      <span className="font-heading text-2xl font-extrabold text-navy">{value}</span>
      {hint && <span className="text-xs text-ink-secondary">{hint}</span>}
    </Card>
  );
}

function ActivityStrip({ days }: { days: string[] }) {
  const grid = useMemo(() => activityGrid(days, todayIso()), [days]);
  const count = grid.filter((g) => g.active).length;
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-1" aria-label={`${count} jour${count > 1 ? "s" : ""} d'activité sur les 28 derniers jours`}>
        {grid.map((g) => (
          <li
            key={g.date}
            title={`${formatDate(g.date, "EEEE d MMMM")} : ${g.active ? "venu" : "absent"}`}
            className={cn("h-5 w-5 rounded-[5px]", g.active ? "bg-[#1F6B4F]" : "bg-[#ECE6DB]")}
          />
        ))}
      </ul>
      <span className="text-xs text-ink-secondary">28 derniers jours · {count} jour{count > 1 ? "s" : ""} d'activité (le plus ancien à gauche)</span>
    </div>
  );
}

function Body({ p, sessionId, learnerId, activeHours, slowingDays }: { p: LearnerProgress; sessionId: string; learnerId: string; activeHours: number; slowingDays: number }) {
  const [answersOf, setAnswersOf] = useState<LessonProgressItem | null>(null);
  return (
    <div className="flex flex-col gap-6">
      {answersOf && (
        <QuizAnswersDialog
          sessionId={sessionId}
          learnerId={learnerId}
          quizId={answersOf.id}
          learnerName={p.name}
          quizTitle={answersOf.title}
          onClose={() => setAnswersOf(null)}
        />
      )}
      <Card radius="stat" className="flex flex-col gap-4 border border-[#E7E0D4] p-5 lg:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={p.name} size="lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="font-heading text-2xl font-bold text-navy">{p.name}</h2>
            {p.subtitle && <span className="text-sm text-ink-secondary">{p.subtitle}</span>}
            <span className="text-sm text-ink-secondary">
              {lastSeenLabel(p.lastActivityAt)}
              {p.lastActivityAt ? ` (${formatDateTime(p.lastActivityAt)})` : ""}
              {p.startedAt ? ` · a commencé le ${formatDate(p.startedAt)}` : ""}
            </span>
          </div>
          <SegmentPill segment={p.segment} />
        </div>
        <p className="text-sm text-ink-secondary">{segmentHelp(p.segment, activeHours, slowingDays)}</p>
        {!p.passwordSet && (
          <p role="note" className="rounded-xl bg-warning-bg px-4 py-3 text-sm text-warning">
            Cet apprenant n'a jamais activé son compte : son invitation n'a pas été utilisée.
          </p>
        )}
        {!p.accountActive && (
          <p role="note" className="rounded-xl bg-error-bg px-4 py-3 text-sm text-error">Son compte est désactivé : il ne peut pas se connecter.</p>
        )}
        {p.segment === "WAITING" && p.accessStartsAt && (
          <p className="text-sm text-ink-secondary">Son accès s'ouvre le {formatDate(p.accessStartsAt)}.</p>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <Stat label="Progression" value={`${p.progressPercent} %`} hint={`${p.lessonsCompleted} / ${p.lessonsTotal} leçons`} />
        <Stat label="Jours actifs" value={p.activeDays} />
        <Stat label="Moyenne quiz" value={p.quizAverage == null ? "—" : `${p.quizAverage} %`} hint="meilleure note par quiz" />
        <Stat label="Lives" value={p.livesTotal === 0 ? "—" : `${p.livesPresent} / ${p.livesTotal}`} hint={p.livesTotal === 0 ? "aucun appel fait" : "présences"} />
        <Stat label="Projet final" value={<Pill variant={PROJECT_TONE[p.project]}>{PROJECT_STATUS_LABELS[p.project]}</Pill>} />
        <Stat label="Certificat" value={<Pill variant={CERT_TONE[p.certificate]}>{CERTIFICATE_STATUS_LABELS[p.certificate]}</Pill>} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {p.modules.length === 0 && (
            <Card radius="stat" className="border border-[#E7E0D4] p-5"><p className="text-sm text-ink-secondary">Le programme ne contient pas encore de leçon.</p></Card>
          )}
          {p.modules.map((m) => (
            <Card key={m.id} radius="stat" className="flex flex-col gap-2 border border-[#E7E0D4] p-5 lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-heading text-lg font-bold text-navy">{m.title}</h3>
                <span className="text-sm font-semibold text-ink">{m.lessonsCompleted} / {m.lessonsTotal}</span>
              </div>
              <ProgressBar
                percent={m.lessonsTotal === 0 ? 0 : Math.round((m.lessonsCompleted * 100) / m.lessonsTotal)}
                label={`Avancement du module ${m.title}`}
              />
              <ul className="flex flex-col">
                {m.lessons.map((l) => <LessonRow key={l.id} lesson={l} onShowAnswers={setAnswersOf} />)}
              </ul>
            </Card>
          ))}
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <Card radius="stat" className="flex flex-col gap-3 border border-[#E7E0D4] p-5 lg:p-6">
            <h3 className="font-heading text-lg font-bold text-navy">Régularité</h3>
            <ActivityStrip days={p.recentActiveDays} />
            <span className="text-xs text-ink-secondary">Dernière connexion : {p.lastLoginAt ? formatDateTime(p.lastLoginAt) : "jamais"}</span>
          </Card>

          <Card radius="stat" className="flex flex-col gap-3 border border-[#E7E0D4] p-5 lg:p-6">
            <h3 className="font-heading text-lg font-bold text-navy">Conditions du certificat</h3>
            {p.conditions.length === 0 && <p className="text-sm text-ink-secondary">Aucune condition définie.</p>}
            <ul className="flex flex-col gap-3">
              {p.conditions.map((c) => (
                <li key={c.key} className="flex flex-col gap-1.5 text-sm">
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-ink">{c.label}</span>
                    <span className="flex items-center gap-1.5 text-ink-secondary">
                      {c.valueLabel}
                      {c.met
                        ? <Check className="h-4 w-4 text-[#1F6B4F]" aria-label="Condition remplie" />
                        : <X className="h-4 w-4 text-[#B3261E]" aria-label="Condition non remplie" />}
                    </span>
                  </span>
                  <ProgressBar percent={c.percent} label={c.label} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AdminLearnerProgress() {
  const { id, learnerId } = useParams<{ id: string; learnerId: string }>();
  const { data, isLoading, isError, error } = useLearnerProgress(id, learnerId);
  const { data: tracking } = useSessionTracking(id);
  const back = `/admin/sessions/${id}?onglet=apprenants`;
  const session = tracking?.data;

  return (
    <AdminLayout
      title={data?.name ?? "Parcours de l'apprenant"}
      description={session ? `Sessions / ${session.sessionName}` : undefined}
    >
      <div className="flex flex-col gap-6">
        <Link to={back} className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-navy hover:text-cta">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />Retour aux apprenants
        </Link>
        {isLoading && <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink-secondary" />}
        {isError && (
          <div role="alert" className="rounded-card bg-error-bg px-5 py-4 text-sm text-error">
            {errorMessage(error, "Impossible de charger le parcours de cet apprenant.")}
          </div>
        )}
        {data && id && learnerId && <Body p={data} sessionId={id} learnerId={learnerId} activeHours={session?.activeHours ?? 48} slowingDays={session?.slowingDays ?? 7} />}
      </div>
    </AdminLayout>
  );
}
