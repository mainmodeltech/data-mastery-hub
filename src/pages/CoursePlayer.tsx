/**
 * CoursePlayer.tsx — lecteur de leçon, Lot 5 (docs/design/screens/app/App-Cours.dc.html
 * + M-Cours.dc.html + M-Programme.dc.html).
 *
 * Lecture vidéo : <iframe> si le serveur fournit `videoEmbedUrl` (Vimeo / YouTube) ; sinon
 * <video> natif sur `videoUrl` ; sinon un état « vidéo pas encore hébergée » — aucun faux lecteur.
 * Les notes sont enregistrées sur le serveur (copie locale en secours) ; les questions à l'équipe passent
 * par LessonQuestions ; les quiz se passent depuis /evaluations (Lot 6).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { learnerService } from "@/services/api/learnerService";
import { lowQualityEmbedUrl, useMediaPrefs } from "@/hooks/useMediaPrefs";
import { useOfflineVideo } from "@/hooks/useOfflineVideo";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Check, ListTree, Loader2, Lock, MessageCircle, Play, X,
} from "lucide-react";

import { Button, Card } from "@/components/shared";
import { DemoDataBanner, LearnerShell } from "@/components/learner/LearnerShell";
import { ResourceLink } from "@/components/learner/ResourceLink";
import { NotebookPanel } from "@/components/learner/NotebookPanel";
import { ProgrammePanel } from "@/components/learner/ProgrammePanel";
import { LockedProgramme } from "@/components/learner/LockedProgramme";
import { LessonQuestions } from "@/components/learner/LessonQuestions";
import { AssignmentPanel } from "@/components/learner/AssignmentPanel";
import { useAssignment } from "@/hooks/useAssignment";
import { useLearnerCourse, useSetLessonProgress } from "@/hooks/useCourse";
import { accessMessage } from "@/lib/accessErrors";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useToast } from "@/hooks/use-toast";
import { buildCourseView, findResumeLessonId, lessonLabel, lessonTitleWithoutLabel } from "@/lib/course";
import { assignmentSummary } from "@/lib/assignment";
import { isLabUrl, labResource } from "@/lib/labo";
import { LABO_URL } from "@/config/labo";
import { ASSIGNMENT_KIND_LABELS, formatDuration, type Lesson, type LessonResource } from "@/types/course.type";

const FILE_COLORS: Record<string, string> = { PDF: "#9A2E06", XLSX: "#1F6B4F", PBIX: "#8A5A00" };

function PreviewBanner({ formationId }: { formationId: string }) {
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-warning-bg px-5 py-3 text-sm text-warning">
      <span>
        <span className="font-bold">Aperçu apprenant</span> — voici ce que verra un apprenant dont l'accès est ouvert (les brouillons ne s'affichent pas).
        Rien n'est enregistré : progression, notes, questions et quiz sont désactivés.
      </span>
      <Link to={`/admin/formations/${formationId}`} className="font-semibold underline">Retour à l'éditeur</Link>
    </div>
  );
}

function PreviewOnly({ what }: { what: string }) {
  return <p className="text-sm text-ink-secondary">{what} ne sont pas disponibles dans l'aperçu : elles appartiennent à l'apprenant.</p>;
}

function ResourceRow({ r, locked }: { r: LessonResource; locked: boolean }) {
  const notebook = isLabUrl(r.url, LABO_URL);
  return (
    <div className="flex items-center gap-3 border-b border-[#E7E0D4] py-3">
      <span
        className={`${notebook ? "w-[68px] bg-navy" : "w-[38px]"} shrink-0 rounded-lg py-1.5 text-center text-[0.6875rem] font-extrabold text-white`}
        style={notebook ? undefined : { background: FILE_COLORS[r.fileType] ?? "#4A5566" }}
      >
        {notebook ? "Notebook" : r.fileType}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[0.9375rem] font-semibold text-ink">{r.name}</span>
        <span className="text-[0.8125rem] text-ink-secondary">{locked ? "Disponible après le quiz" : r.sizeLabel ?? r.note ?? ""}</span>
      </span>
      {locked ? (
        <Lock className="h-4 w-4 text-ink-secondary" aria-label="Verrouillé" />
      ) : r.url ? (
        <ResourceLink url={r.url} name={r.name} />
      ) : (
        <span className="rounded-pill bg-warning-bg px-2 py-0.5 text-[0.625rem] font-bold uppercase text-warning">bientôt</span>
      )}
    </div>
  );
}

type NoteStatus = "idle" | "saving" | "saved" | "local";

/**
 * Notes personnelles : enregistrées sur le serveur (synchronisées entre appareils) avec une copie locale ;
 * si le serveur est injoignable, la note reste sur l'appareil et le statut l'indique.
 */
function Notes({ lessonId }: { lessonId: string }) {
  const key = `notes:${lessonId}`;
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<NoteStatus>("idle");
  const loaded = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    loaded.current = false;
    let local = "";
    try { local = localStorage.getItem(key) ?? ""; } catch { /* stockage indisponible */ }
    setValue(local);
    setStatus("idle");
    learnerService.note(lessonId)
      .then((note) => {
        if (cancelled) return;
        // Le serveur fait foi ; une note locale jamais synchronisée est conservée et renvoyée
        if (note.content === "" && local !== "") {
          setStatus("saving");
          learnerService.saveNote(lessonId, local).then(() => !cancelled && setStatus("saved")).catch(() => !cancelled && setStatus("local"));
        } else {
          setValue(note.content);
          try { localStorage.setItem(key, note.content); } catch { /* ignoré */ }
        }
      })
      .catch(() => { if (!cancelled) setStatus("local"); })
      .finally(() => { loaded.current = true; });
    return () => { cancelled = true; window.clearTimeout(timer.current); };
  }, [lessonId, key]);

  const change = (next: string) => {
    setValue(next);
    try { localStorage.setItem(key, next); } catch { /* ignoré */ }
    setStatus("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      learnerService.saveNote(lessonId, next).then(() => setStatus("saved")).catch(() => setStatus("local"));
    }, 800);
  };

  const statusText: Record<NoteStatus, string> = {
    idle: "Vos notes sont synchronisées entre vos appareils.",
    saving: "Enregistrement…",
    saved: "Enregistrée.",
    local: "Enregistrée sur cet appareil ; la synchronisation reprendra dès que la connexion revient.",
  };

  return (
    <div className="flex flex-col gap-2">
      <textarea
        aria-label="Mes notes"
        rows={6}
        maxLength={10000}
        value={value}
        placeholder="Vos notes sur cette leçon…"
        onChange={(e) => change(e.target.value)}
        className="w-full rounded-card border border-[#D6CEC0] bg-white p-3 text-sm outline-none focus:border-navy"
      />
      <span role="status" className="text-xs text-ink-secondary">{statusText[status]}</span>
    </div>
  );
}

/** Modes de lecture : économie de données (chargement à la demande, basse qualité) et audio seul. */
function MediaModeBar({ prefs, offline }: { prefs: ReturnType<typeof useMediaPrefs>; offline?: ReturnType<typeof useOfflineVideo> }) {
  const chip = (active: boolean) =>
    `inline-flex min-h-[36px] items-center gap-1.5 rounded-pill border px-3.5 text-[0.8125rem] font-semibold ${
      active ? "border-navy bg-navy text-white" : "border-[#D6CEC0] bg-white text-navy"
    }`;
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Modes de lecture">
      <button type="button" aria-pressed={prefs.dataSaver} onClick={() => prefs.setDataSaver(!prefs.dataSaver)} className={chip(prefs.dataSaver)}>
        Économie de données
      </button>
      <button type="button" aria-pressed={prefs.audioOnly} onClick={() => prefs.setAudioOnly(!prefs.audioOnly)} className={chip(prefs.audioOnly)}>
        Audio seul
      </button>
      {offline && offline.state !== "unsupported" && offline.state !== "checking" && (
        offline.state === "ready" ? (
          <button type="button" onClick={() => void offline.remove()} className={chip(true)}>
            Disponible hors ligne{offline.sizeLabel ? ` · ${offline.sizeLabel}` : ""} — retirer
          </button>
        ) : (
          <button type="button" disabled={offline.state === "downloading"} onClick={() => void offline.download()} className={chip(false)}>
            {offline.state === "downloading" ? "Téléchargement…" : offline.state === "error" ? "Téléchargement impossible — réessayer" : "Télécharger pour regarder hors ligne"}
          </button>
        )
      )}
    </div>
  );
}

function LessonBody({ lesson, formationId, formationTitle, onProgress, onEnded, startAt, preview }: {
  lesson: Lesson; formationId: string; formationTitle: string; onProgress: (s: number) => void; onEnded: () => void; startAt: number; preview: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSent = useRef(0);
  const prefs = useMediaPrefs();
  const offline = useOfflineVideo(lesson.type === "VIDEO" && !lesson.videoEmbedUrl ? lesson.videoUrl : null, { title: lesson.title, formationTitle });
  const [started, setStarted] = useState(false);

  useEffect(() => { setStarted(false); }, [lesson.id]);

  useEffect(() => {
    if (videoRef.current && startAt > 0) videoRef.current.currentTime = startAt;
  }, [lesson.id, startAt]);

  if (lesson.type === "VIDEO") {
    // Vimeo / YouTube : l'adresse d'intégration vient du serveur, jamais construite depuis videoUrl.
    // Le lecteur tiers ne remonte pas la position : la leçon se marque terminée à la main.
    if (lesson.videoEmbedUrl) {
      const loadOnDemand = prefs.dataSaver && !started;
      return (
        <div className="flex flex-col gap-2">
          <MediaModeBar prefs={prefs} />
          {loadOnDemand ? (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[18px] bg-navy-dark px-6 text-center">
              <p className="text-sm text-[#D5DEE8]">Économie de données : la vidéo ne se charge qu'à votre demande.</p>
              <Button type="button" variant="primary" shape="pill" onClick={() => setStarted(true)}>
                <Play />{prefs.audioOnly ? "Écouter" : "Lire la vidéo"}
              </Button>
            </div>
          ) : (
            <iframe
              key={`${lesson.id}-${prefs.audioOnly}`}
              src={prefs.dataSaver ? lowQualityEmbedUrl(lesson.videoEmbedUrl) : lesson.videoEmbedUrl}
              title={lesson.title}
              allow="fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className={prefs.audioOnly ? "h-16 w-full rounded-[18px] border-0 bg-navy-dark" : "aspect-video w-full rounded-[18px] border-0 bg-navy-dark"}
            />
          )}
        </div>
      );
    }
    if (lesson.videoUrl) {
      const progress = {
        onTimeUpdate: (e: React.SyntheticEvent<HTMLMediaElement>) => {
          const t = Math.floor(e.currentTarget.currentTime);
          if (Math.abs(t - lastSent.current) >= 10) {
            lastSent.current = t;
            onProgress(t);
          }
        },
        onEnded,
      };
      const source = offline.localUrl ?? lesson.videoUrl;
      return (
        <div className="flex flex-col gap-2">
          <MediaModeBar prefs={prefs} offline={offline} />
          {prefs.audioOnly ? (
            <audio key={`${lesson.id}-${source}`} src={source} controls preload="none" className="w-full" {...progress} />
          ) : (
            <video
              ref={videoRef}
              key={`${lesson.id}-${source}`}
              src={source}
              controls
              playsInline
              preload={prefs.dataSaver ? "none" : "metadata"}
              className="aspect-video w-full rounded-[18px] bg-navy-dark"
              {...progress}
            />
          )}
        </div>
      );
    }
    return (
      <div className="relative flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[18px] bg-navy-dark text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-pill bg-cta/40 lg:h-[84px] lg:w-[84px]">
          <Play className="h-7 w-7 text-white/70 lg:h-9 lg:w-9" />
        </span>
        <p className="px-6 text-sm text-[#D5DEE8]">
          Vidéo pas encore hébergée{lesson.durationSeconds ? ` · durée prévue ${formatDuration(lesson.durationSeconds)}` : ""}.
        </p>
      </div>
    );
  }

  if (lesson.type === "ASSIGNMENT") {
    return preview ? (
      <Card radius="stat" variant="sand" className="flex flex-col gap-2 p-8">
        <p className="font-heading text-lg font-bold text-navy">Travail à rendre</p>
        <p className="text-sm text-ink-secondary">
          {assignmentSummary(lesson.assignment, ASSIGNMENT_KIND_LABELS)}. L'apprenant l'ouvre, y dépose ses fichiers et le rend ici ; rien de tout cela n'est actif dans l'aperçu.
        </p>
      </Card>
    ) : (
      <AssignmentPanel lesson={lesson} formationId={formationId} />
    );
  }

  const info: Record<string, { title: string; text: string }> = {
    QUIZ: { title: "Quiz", text: lesson.quiz ? `${lesson.quiz.questionCount} questions · ${lesson.quiz.passThreshold} % requis pour valider.` : "Ce quiz se passe depuis vos évaluations." },
    LIVE: { title: "Session en direct", text: lesson.liveAt ? `Prévue le ${new Date(lesson.liveAt).toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" })}.` : "Date à venir." },
    RESOURCE: { title: "Ressources", text: "Retrouvez les fichiers de cette étape ci-dessous." },
  };
  const i = info[lesson.type];
  return (
    <Card radius="stat" variant="sand" className="flex flex-col items-start gap-2 p-8">
      <p className="font-heading text-lg font-bold text-navy">{i.title}</p>
      <p className="text-sm text-ink-secondary">{i.text}</p>
      {lesson.type === "QUIZ" && !preview && (
        <Button asChild variant="navy" shape="rounded" size="sm">
          <Link to={`/espace/formations/${formationId}/evaluations`}>Voir mes évaluations</Link>
        </Button>
      )}
      {lesson.type === "LIVE" && lesson.liveUrl && (
        <Button asChild variant="navy" shape="rounded" size="sm">
          <a href={lesson.liveUrl} target="_blank" rel="noreferrer">Rejoindre le live</a>
        </Button>
      )}
    </Card>
  );
}

/**
 * `preview` : aperçu apprenant du personnel (/admin/formations/:id/apercu) — le programme tel qu'un apprenant dont l'accès est ouvert le voit,
 * sans inscription : rien n'est enregistré (progression, notes, questions, quiz) et le serveur ne livre que du contenu en lecture.
 */
export default function CoursePlayer({ preview = false }: { preview?: boolean }) {
  const { id: formationId, lessonId } = useParams<{ id: string; lessonId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const wide = useMediaQuery("(min-width: 1024px)");
  // Notebook ouvert : la mise en page ne change plus. Passer de l'une à l'autre (fenêtre redimensionnée, plein écran)
  // rechargerait le notebook et ferait perdre ce qui n'est pas enregistré.
  const [notebookOpen, setNotebookOpen] = useState(false);
  const layout = useRef(wide);
  if (!notebookOpen) layout.current = wide;
  const isDesktop = layout.current;
  const { data: result, isLoading, isError, error } = useLearnerCourse(formationId, preview);
  const setProgress = useSetLessonProgress(formationId ?? "");

  const [tab, setTab] = useState<"resources" | "description" | "notes" | "questions">("resources");
  const [sheetOpen, setSheetOpen] = useState(false);

  const course = result?.data;
  const basePath = preview ? `/admin/formations/${formationId}/apercu` : `/espace/formations/${formationId}`;
  const exitPath = preview ? `/admin/formations/${formationId}` : "/espace";
  const view = useMemo(() => (course ? buildCourseView(course.content, course.progress) : null), [course]);
  // Consignes d'un travail : affichées une fois le travail ouvert (confort de lecture ; le serveur ne les cache pas)
  const isAssignment = !preview && !!course && course.content.modules.some((m) => m.lessons.some((l) => l.id === lessonId && l.type === "ASSIGNMENT"));
  const assignment = useAssignment(lessonId, isAssignment && !course?.locked);
  const instructionsHidden = isAssignment && (assignment.data?.status ?? "NOT_STARTED") === "NOT_STARTED";

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-ink-secondary" /></div>;
  }
  if (isError || !course || !view || !formationId) {
    return (
      <LearnerShell title="Formation">
        <div role="alert" className="rounded-card bg-error-bg px-5 py-4 text-sm text-error">
          {accessMessage(error) ?? "Cette formation est introuvable ou n'est pas accessible avec votre compte."}{" "}
          <Link to={exitPath} className="font-semibold underline">{preview ? "Retour à l'éditeur" : "Retour à mon espace"}</Link>
        </div>
      </LearnerShell>
    );
  }

  // Cohorte pas encore ouverte : structure seule, cadenas partout, aucun lecteur (le serveur ne livre aucun contenu)
  if (course.locked) return <LockedProgramme course={course} formationId={formationId} lessonId={lessonId} />;

  if (!lessonId) {
    const resume = findResumeLessonId(course.content, course.progress);
    return resume ? <Navigate to={`${basePath}/lecons/${resume}`} replace /> : <Navigate to={exitPath} replace />;
  }

  const idx = view.lessons.findIndex((l) => l.lesson.id === lessonId);
  if (idx === -1) return <Navigate to={basePath} replace />;
  const current = view.lessons[idx];
  const { lesson, module, moduleIndex, indexInModule } = current;
  if (view.lockedModules.has(module.id)) {
    return <Navigate to={basePath} replace />;
  }

  const prev = view.lessons[idx - 1];
  const next = view.lessons.slice(idx + 1).find((l) => !view.lockedModules.has(l.module.id));
  const isDone = view.completed.has(lesson.id);
  const position = view.positions.get(lesson.id) ?? 0;
  const duration = lesson.durationSeconds ?? 0;
  const videoPercent = duration > 0 ? Math.min(100, Math.round((position / duration) * 100)) : 0;
  const goTo = (l?: typeof next) => l && navigate(`${basePath}/lecons/${l.lesson.id}`);

  // Aperçu : rien n'est enregistré (le serveur refuserait de toute façon : aucune inscription)
  const save = (completed: boolean, positionSeconds: number) =>
    !preview && setProgress.mutate(
      { lessonId: lesson.id, completed, positionSeconds },
      { onError: () => toast({ title: "Progression non enregistrée", description: "Réessayez dans un instant.", variant: "destructive" }) }
    );

  const quizLesson = module.lessons.find((l) => l.type === "QUIZ");
  const heading = `MODULE ${moduleIndex + 1} · LEÇON ${indexInModule + 1} SUR ${module.lessons.length}`;
  const label = lessonLabel(lesson.title);
  const title = lessonTitleWithoutLabel(lesson.subtitle ?? lesson.title);
  const resources = lesson.resources;
  // Un travail pas encore commencé ne montre ni consignes ni ressources : son notebook non plus
  const notebook = instructionsHidden ? null : labResource(resources, LABO_URL);

  const body = (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <span className="text-[0.8125rem] font-bold tracking-[1px] text-cta">{heading}</span>
        <h2 className="font-heading text-2xl font-extrabold text-navy lg:text-[1.875rem]">{label && `${label} · `}{title}</h2>
      </div>

      {/* Leçon « Ressource » avec un notebook : il remplace la carte d'annonce */}
      {!(notebook && lesson.type === "RESOURCE") && (
        <LessonBody
          lesson={lesson}
          formationId={formationId}
          formationTitle={course.content.title}
          startAt={position}
          preview={preview}
          onProgress={(s) => save(isDone, s)}
          onEnded={() => save(true, duration)}
        />
      )}
      {notebook && <NotebookPanel key={`${lesson.id}-${notebook.url}`} url={notebook.url} name={notebook.name} labUrl={LABO_URL} onOpenChange={setNotebookOpen} />}
      {lesson.type === "VIDEO" && !lesson.videoEmbedUrl && duration > 0 && (
        <div className="flex justify-between text-[0.8125rem] text-ink-secondary">
          <span>{formatDuration(position)} / {formatDuration(duration)}</span>
          <span>{videoPercent} % vu</span>
        </div>
      )}

      <div className="hidden flex-wrap items-center justify-between gap-3 lg:flex">
        <Button variant="outline" shape="rounded" size="sm" className="border-transparent" disabled={!prev} onClick={() => goTo(prev)}>
          <ArrowLeft className="h-4 w-4" /> Leçon précédente
        </Button>
        <div className="flex gap-2.5">
          <Button
            variant="outline"
            shape="rounded"
            size="sm"
            aria-pressed={isDone}
            disabled={preview || lesson.type === "ASSIGNMENT"}
            title={lesson.type === "ASSIGNMENT" ? "Un travail est terminé quand vous le rendez." : undefined}
            onClick={() => save(!isDone, position)}
          >
            <Check className="h-4 w-4" /> {isDone ? "Terminée" : "Marquer comme terminée"}
          </Button>
          <Button variant="navy" shape="rounded" size="sm" disabled={!next} onClick={() => goTo(next)}>
            Leçon suivante <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div role="tablist" className="flex gap-7 overflow-x-auto border-b border-[#E7E0D4] text-[0.9375rem] font-semibold">
        {([
          ["resources", `Ressources (${resources.length})`],
          ["description", "Description"],
          ["notes", "Mes notes"],
          ["questions", "Questions"],
        ] as const).map(([k, l]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`-mb-px whitespace-nowrap border-b-2 py-3 ${tab === k ? "border-cta font-bold text-navy" : "border-transparent text-ink-secondary"}`}
          >
            {l}
          </button>
        ))}
      </div>
      <div>
        {instructionsHidden && (tab === "resources" || tab === "description") && (
          <p className="text-sm text-ink-secondary">Les consignes et les ressources s'affichent dès que vous commencez le travail.</p>
        )}
        {!(instructionsHidden && (tab === "resources" || tab === "description")) && tab === "resources" &&
          (resources.length === 0 ? (
            <p className="text-sm text-ink-secondary">Aucune ressource pour cette leçon.</p>
          ) : (
            resources.map((r) => (
              <ResourceRow key={r.id} r={r} locked={!!r.lockedUntilQuiz} />
            ))
          ))}
        {!instructionsHidden && tab === "description" && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">{lesson.description ?? "Pas de description pour cette leçon."}</p>
        )}
        {tab === "notes" && (preview ? <PreviewOnly what="Les notes personnelles" /> : <Notes lessonId={lesson.id} />)}
        {tab === "questions" && (preview ? <PreviewOnly what="Les questions à l'équipe" /> : <LessonQuestions lessonId={lesson.id} disabled={result?.demo} />)}
      </div>

      {!isDesktop && next && (
        <div className="rounded-card bg-warning-bg px-4 py-3 text-[0.8125rem] text-warning">
          Suivant : {next.lesson.title}.
        </div>
      )}
    </div>
  );

  const sidebar = (
    <Card radius="stat" className="overflow-hidden p-0">
      <ProgrammePanel formationId={formationId} basePath={basePath} content={course.content} view={view} currentLessonId={lesson.id} />
      {!preview && quizLesson && quizLesson.quiz && (
        <Link
          to={`/espace/formations/${formationId}/evaluations`}
          className="m-4 flex flex-col gap-1.5 rounded-[14px] bg-warning-bg p-4"
        >
          <span className="text-sm font-bold text-warning">{quizLesson.title}</span>
          <span className="text-[0.8125rem] text-ink">
            {course.content.settings.sequentialUnlock
              ? `${quizLesson.quiz.passThreshold} % requis pour ouvrir le module suivant.`
              : `${quizLesson.quiz.questionCount} questions · ${quizLesson.quiz.passThreshold} % requis.`}
          </span>
        </Link>
      )}
    </Card>
  );

  if (isDesktop) {
    return (
      <LearnerShell
        title={course.content.title}
        description={[course.cohortLabel, course.trainerName && `formateur : ${course.trainerName}`].filter(Boolean).join(" · ")}
        withTabBar={false}
      >
        <div className="flex flex-col gap-5">
          {result?.demo && <DemoDataBanner />}
          {preview && <PreviewBanner formationId={formationId} />}
          {!preview && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setTab("questions")}
                className="flex items-center gap-2 rounded-card border border-[#D6CEC0] bg-white px-4 py-2.5 text-sm font-semibold text-navy"
              >
                <MessageCircle className="h-4 w-4" /> Poser une question
              </button>
            </div>
          )}
          <div className={`grid items-start gap-6 ${notebook ? "" : "xl:grid-cols-[minmax(0,1fr),360px]"}`}>
            {body}
            {sidebar}
          </div>
        </div>
      </LearnerShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white pb-20">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7E0D4] bg-white px-3 py-2">
        <Link to={exitPath} aria-label="Retour" className="flex h-11 w-11 items-center justify-center text-navy">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <span className="font-heading font-bold text-navy">{course.content.title}</span>
        <button
          type="button"
          aria-label="Programme"
          onClick={() => setSheetOpen(true)}
          className="flex h-11 w-11 items-center justify-center text-navy"
        >
          <ListTree className="h-5 w-5" />
        </button>
      </header>
      <div className="flex flex-col gap-4 p-4">
        {result?.demo && <DemoDataBanner />}
        {preview && <PreviewBanner formationId={formationId} />}
        {body}
      </div>

      {sheetOpen && (
        <div className="fixed inset-0 z-30 flex items-end bg-navy-dark/50" onClick={() => setSheetOpen(false)}>
          <div
            role="dialog"
            aria-label="Programme"
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-[24px] bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between bg-white px-5 pt-3">
              <span className="mx-auto mb-2 h-[5px] w-10 rounded-pill bg-[#D6CEC0]" />
              <button type="button" aria-label="Fermer" onClick={() => setSheetOpen(false)} className="absolute right-3 top-2 flex h-10 w-10 items-center justify-center">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ProgrammePanel
              formationId={formationId}
              basePath={basePath}
              content={course.content}
              view={view}
              currentLessonId={lesson.id}
              expandAll={false}
              onNavigate={() => setSheetOpen(false)}
            />
          </div>
        </div>
      )}
      <div className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-[1fr,2fr] gap-2.5 border-t border-[#E7E0D4] bg-white p-3">
        <Button variant="outline" shape="rounded" disabled={!prev} onClick={() => goTo(prev)}>Préc.</Button>
        <Button
          variant="primary"
          shape="rounded"
          onClick={() => {
            // Un travail est terminé quand il est rendu, pas en passant à la suite
            if (lesson.type !== "ASSIGNMENT") save(true, position);
            goTo(next);
          }}
        >
          {lesson.type === "ASSIGNMENT" ? "Leçon suivante" : "Terminer et suivant"}
        </Button>
      </div>
    </div>
  );
}
