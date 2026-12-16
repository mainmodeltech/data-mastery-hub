/**
 * Formulaire d'une leçon du programme (éditeur de formation).
 * Contrat : api-contract.md §3.D quater et decies.
 *  - vidéo : un seul champ « Lien de la vidéo » (Vimeo ou YouTube). `videoProvider` et
 *    `videoEmbedUrl` sont en lecture seule, calculés par le serveur à l'enregistrement : l'aperçu
 *    n'utilise que `videoEmbedUrl`, jamais une adresse construite depuis le lien saisi ;
 *  - quiz : `questionCount`, `passThreshold` (1–100) et `maxAttempts` (vide = illimité) ;
 *    les questions se saisissent dans la banque de questions (leçon déjà enregistrée) ;
 *  - ressources : 30 par leçon au plus, liens http(s), réordonnables par glisser-déposer (poignée) ;
 *  - travail à rendre (ASSIGNMENT) : nom (TP / exercice / pratique), délai facultatif compté dès la 1re ouverture par
 *    l'apprenant, obligatoire ou facultatif ; la consigne = description + ressources. 4 travaux par module au plus.
 */
import { Link } from "react-router-dom";
import { DndContext, closestCenter, type DragEndEvent, type UniqueIdentifier } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/shared";
import { QuizQuestionsEditor } from "@/components/admin/QuizQuestionsEditor";
import { SortableItem } from "@/components/admin/sortable";
import { sortableAccessibility, useSortableSensors } from "@/components/admin/sortableConfig";
import { MAX_ASSIGNMENTS_PER_MODULE, MAX_DUE, defaultAssignment } from "@/lib/assignment";
import { moveById } from "@/lib/reorder";
import type { QuizQuestionEdit } from "@/types/authoring.type";
import {
  ASSIGNMENT_KIND_LABELS, LESSON_STATUS_LABELS, LESSON_TYPE_LABELS,
  type AssignmentDueUnit, type AssignmentKind, type AssignmentSettings, type Lesson, type LessonResource, type LessonStatus, type LessonType,
} from "@/types/course.type";

const fieldClass = "w-full rounded-[10px] border border-[#D6CEC0] bg-white px-3 py-2 text-sm text-ink outline-none focus:border-navy";
const labelClass = "flex flex-col gap-1 text-xs font-semibold text-ink-secondary";
export const MAX_RESOURCES = 30;
const FILE_TYPES = ["PDF", "XLSX", "PBIX", "DOCX", "PPTX", "ZIP", "CSV", "LIEN"];

export const newClientId = () => `new-${crypto.randomUUID()}`;
export const isSaved = (id: string) => !id.startsWith("new-");

/** Mode « proposition » (formateur) : statuts restreints, ressources en ligne non retirables, questions éditées sur place. */
export interface LessonProposalMode {
  allowedStatuses: LessonStatus[];
  questions: QuizQuestionEdit[];
  onQuestions: (q: QuizQuestionEdit[]) => void;
}

export function LessonForm({ lesson, onChange, proposal, otherAssignments = 0 }: {
  lesson: Lesson; onChange: (l: Lesson) => void; proposal?: LessonProposalMode;
  /** Travaux déjà présents dans le module, cette leçon exclue : à 4, le type « Travail à rendre » n'est plus proposé. */
  otherAssignments?: number;
}) {
  const set = <K extends keyof Lesson>(k: K, v: Lesson[K]) => onChange({ ...lesson, [k]: v });

  const changeType = (type: LessonType) =>
    onChange({
      ...lesson,
      type,
      quiz: type === "QUIZ" ? lesson.quiz ?? { questionCount: 10, passThreshold: 70, maxAttempts: 3 } : lesson.quiz,
      assignment: type === "ASSIGNMENT" ? lesson.assignment ?? defaultAssignment() : null,
    });

  const assignment = lesson.assignment ?? defaultAssignment();
  const setAssignment = (patch: Partial<AssignmentSettings>) => set("assignment", { ...assignment, ...patch });
  /**
   * Dans une proposition, un formateur peut proposer un NOUVEAU travail (brouillon, relu par la pédagogie) ; un travail déjà en ligne
   * a des apprenants en cours : ses réglages et son type ne se changent pas par proposition (le serveur le refuse aussi).
   */
  const online = !!proposal && isSaved(lesson.id);
  const lockAssignments = online;

  const setQuiz = (patch: Partial<NonNullable<Lesson["quiz"]>>) =>
    set("quiz", { questionCount: 10, passThreshold: 70, maxAttempts: 3, ...lesson.quiz, ...patch });

  const sensors = useSortableSensors();
  const resourceLabel = (id: UniqueIdentifier) => lesson.resources.find((r) => r.id === id)?.name || "ressource";
  const onResourceDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) set("resources", moveById(lesson.resources, String(active.id), String(over.id)));
  };
  const setResource = (id: string, patch: Partial<LessonResource>) =>
    set("resources", lesson.resources.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="grid gap-3 border-t border-[#E7E0D4] bg-white p-4 sm:grid-cols-2">
      <label className={`${labelClass} sm:col-span-2`}>
        Titre *
        <input className={fieldClass} value={lesson.title} maxLength={255} onChange={(e) => set("title", e.target.value)} />
      </label>
      <label className={labelClass}>
        Type
        <select className={fieldClass} value={lesson.type} disabled={online && lesson.type === "ASSIGNMENT"} onChange={(e) => changeType(e.target.value as LessonType)}>
          {(Object.keys(LESSON_TYPE_LABELS) as LessonType[]).map((t) => (
            <option key={t} value={t} disabled={t === "ASSIGNMENT" && lesson.type !== "ASSIGNMENT" && (online || otherAssignments >= MAX_ASSIGNMENTS_PER_MODULE)}>
              {LESSON_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        Statut
        <select className={fieldClass} value={lesson.status} onChange={(e) => set("status", e.target.value as LessonStatus)}>
          {(proposal ? proposal.allowedStatuses : (Object.keys(LESSON_STATUS_LABELS) as LessonStatus[])).map((s) => <option key={s} value={s}>{LESSON_STATUS_LABELS[s]}</option>)}
        </select>
        <span className="font-normal">Brouillon : invisible des apprenants. Programmé : visible sans vidéo.</span>
      </label>
      <label className={`${labelClass} sm:col-span-2`}>
        Sous-titre
        <input className={fieldClass} value={lesson.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value || null)} />
      </label>

      {lesson.type === "VIDEO" && (
        <>
          <label className={`${labelClass} sm:col-span-2`}>
            Lien de la vidéo (Vimeo ou YouTube)
            <input
              type="url"
              className={fieldClass}
              placeholder="https://vimeo.com/123456789"
              value={lesson.videoUrl ?? ""}
              onChange={(e) => set("videoUrl", e.target.value || null)}
            />
          </label>
          <div className="sm:col-span-2">
            {lesson.videoEmbedUrl ? (
              <iframe
                src={lesson.videoEmbedUrl}
                title={`Aperçu : ${lesson.title}`}
                allow="fullscreen; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="aspect-video w-full max-w-md rounded-[14px] border-0 bg-navy-dark"
              />
            ) : (
              <p className="text-xs text-ink-secondary">
                {lesson.videoUrl
                  ? "L'aperçu apparaît après l'enregistrement du programme (le serveur reconnaît l'hébergeur)."
                  : "Collez le lien de partage de la vidéo : l'aperçu apparaîtra après l'enregistrement."}
              </p>
            )}
          </div>
          <label className={labelClass}>
            Durée (minutes)
            <input type="number" min={0} className={fieldClass} value={lesson.durationSeconds ? Math.round(lesson.durationSeconds / 60) : ""}
              onChange={(e) => set("durationSeconds", e.target.value ? Number(e.target.value) * 60 : null)} />
          </label>
        </>
      )}

      {lesson.type === "LIVE" && (
        <>
          <label className={labelClass}>
            Date et heure (heure du site)
            <input type="datetime-local" className={fieldClass} value={lesson.liveAt ? lesson.liveAt.slice(0, 16) : ""} onChange={(e) => set("liveAt", e.target.value || null)} />
          </label>
          <label className={labelClass}>
            Lien (Google Meet, Zoom…)
            <input type="url" className={fieldClass} value={lesson.liveUrl ?? ""} onChange={(e) => set("liveUrl", e.target.value || null)} />
          </label>
        </>
      )}

      {lesson.type === "ASSIGNMENT" && (
        <fieldset className="grid gap-3 rounded-[12px] border border-[#E7E0D4] bg-[#FBF8F2] p-3 sm:col-span-2 sm:grid-cols-2" disabled={lockAssignments}>
          <legend className="px-1 text-xs font-semibold text-navy">Travail à rendre</legend>
          <label className={labelClass}>
            Nom affiché à l'apprenant
            <select className={fieldClass} value={assignment.kind} onChange={(e) => setAssignment({ kind: e.target.value as AssignmentKind })}>
              {(Object.keys(ASSIGNMENT_KIND_LABELS) as AssignmentKind[]).map((k) => <option key={k} value={k}>{ASSIGNMENT_KIND_LABELS[k]}</option>)}
            </select>
          </label>
          <div className={labelClass}>
            Délai pour le rendre
            <div className="flex gap-2">
              <input
                type="number" min={1} max={assignment.dueUnit ? MAX_DUE[assignment.dueUnit] : undefined} placeholder="Sans échéance"
                aria-label="Durée du délai" className={fieldClass} value={assignment.dueAmount ?? ""}
                onChange={(e) => {
                  const amount = e.target.value ? Number(e.target.value) : null;
                  setAssignment({ dueAmount: amount, dueUnit: amount == null ? null : assignment.dueUnit ?? "DAYS" });
                }}
              />
              <select
                aria-label="Unité du délai" className={`${fieldClass} !w-32 shrink-0`} value={assignment.dueUnit ?? "DAYS"}
                disabled={assignment.dueAmount == null}
                onChange={(e) => setAssignment({ dueUnit: e.target.value as AssignmentDueUnit })}
              >
                <option value="DAYS">jours</option>
                <option value="HOURS">heures</option>
              </select>
            </div>
            <span className="font-normal">Le délai ne démarre que lorsque l'apprenant ouvre le travail. Vide = sans échéance. Un rendu en retard reste accepté, marqué « en retard ».</span>
          </div>
          <label className="flex items-start gap-2 text-xs text-ink sm:col-span-2">
            <input type="checkbox" className="mt-0.5" checked={assignment.required} onChange={(e) => setAssignment({ required: e.target.checked })} />
            <span>
              <span className="font-semibold">Obligatoire pour passer au module suivant.</span>{" "}
              Décoché : le travail est facultatif et ne bloque jamais la progression.
            </span>
          </label>
          <p className="text-xs text-ink-secondary sm:col-span-2">
            La consigne se rédige dans la description ci-dessous ; ajoutez les documents utiles dans les ressources.
            {lockAssignments && " Ce travail est déjà en ligne : ses réglages se modifient hors proposition."}
          </p>
        </fieldset>
      )}

      {lesson.type === "QUIZ" && (
        <>
          <label className={labelClass}>
            Questions tirées au sort
            <input type="number" min={1} className={fieldClass} value={lesson.quiz?.questionCount ?? ""}
              onChange={(e) => setQuiz({ questionCount: Number(e.target.value) })} />
          </label>
          <label className={labelClass}>
            Seuil de réussite (%)
            <input type="number" min={1} max={100} className={fieldClass} value={lesson.quiz?.passThreshold ?? ""}
              onChange={(e) => setQuiz({ passThreshold: Number(e.target.value) })} />
          </label>
          <label className={labelClass}>
            Tentatives max (vide = illimité)
            <input type="number" min={1} className={fieldClass} value={lesson.quiz?.maxAttempts ?? ""}
              onChange={(e) => setQuiz({ maxAttempts: e.target.value ? Number(e.target.value) : null })} />
          </label>
          <div className="flex items-end">
            {proposal ? (
              <p className="text-xs text-ink-secondary">Les questions se modifient plus bas.</p>
            ) : isSaved(lesson.id) ? (
              <Button asChild variant="navy" shape="rounded" size="sm">
                <Link to={`/admin/lessons/${lesson.id}/quiz`}>Gérer les questions</Link>
              </Button>
            ) : (
              <p className="text-xs text-ink-secondary">Enregistrez le programme pour pouvoir saisir les questions de ce quiz.</p>
            )}
          </div>
        </>
      )}

      <label className={`${labelClass} sm:col-span-2`}>
        Description
        <textarea rows={3} className={fieldClass} value={lesson.description ?? ""} onChange={(e) => set("description", e.target.value || null)} />
      </label>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-ink-secondary">Ressources ({lesson.resources.length}/{MAX_RESOURCES})</span>
          <Button
            type="button"
            variant="outline"
            shape="rounded"
            size="sm"
            disabled={lesson.resources.length >= MAX_RESOURCES}
            onClick={() => set("resources", [...lesson.resources, { id: newClientId(), name: "", fileType: "PDF", url: "", lockedUntilQuiz: false }])}
          >
            <Plus className="h-4 w-4" /> Ajouter une ressource
          </Button>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} accessibility={sortableAccessibility(resourceLabel)} onDragEnd={onResourceDragEnd}>
        <SortableContext items={lesson.resources.map((r) => r.id)} strategy={verticalListSortingStrategy}>
        {lesson.resources.map((r, ri) => (
          <SortableItem key={r.id} id={r.id} data={{ type: "resource" }} handleLabel={`Déplacer la ressource ${r.name || ri + 1}`} className="rounded-[10px] border border-[#E7E0D4] bg-white p-3">
           {({ handle }) => (
            <div className="flex items-start gap-2">
              {handle}
              <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[minmax(0,1.2fr)_110px_minmax(0,1.6fr)_auto]">
            <input aria-label="Nom de la ressource" placeholder="Nom (ex. Support du module 1)" className={fieldClass} value={r.name} onChange={(e) => setResource(r.id, { name: e.target.value })} />
            <select aria-label="Type de fichier" className={fieldClass} value={FILE_TYPES.includes(r.fileType) ? r.fileType : "LIEN"} onChange={(e) => setResource(r.id, { fileType: e.target.value })}>
              {FILE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input aria-label="Adresse du fichier" type="url" placeholder="https://…" className={fieldClass} value={r.url ?? ""} onChange={(e) => setResource(r.id, { url: e.target.value })} />
            {proposal && isSaved(r.id) ? (
              <span className="justify-self-end p-2 text-xs text-ink-secondary">En ligne</span>
            ) : (
              <button type="button" aria-label="Supprimer la ressource" className="justify-self-end p-2" onClick={() => set("resources", lesson.resources.filter((x) => x.id !== r.id))}>
                <Trash2 className="h-4 w-4 text-error" />
              </button>
            )}
            <label className="flex items-center gap-2 text-xs text-ink-secondary sm:col-span-4">
              <input type="checkbox" className="h-4 w-4 accent-[#1A3A5B]" checked={!!r.lockedUntilQuiz} onChange={(e) => setResource(r.id, { lockedUntilQuiz: e.target.checked })} />
              Débloquer seulement après la réussite du quiz du module
            </label>
              </div>
            </div>
           )}
          </SortableItem>
        ))}
        </SortableContext>
        </DndContext>
      </div>

      {proposal && lesson.type === "QUIZ" && (
        <div className="flex flex-col gap-3 sm:col-span-2">
          <span className="text-xs font-semibold text-ink-secondary">Banque de questions ({proposal.questions.length})</span>
          <QuizQuestionsEditor questions={proposal.questions} onChange={proposal.onQuestions} lockExisting idPrefix={lesson.id} />
        </div>
      )}
    </div>
  );
}
