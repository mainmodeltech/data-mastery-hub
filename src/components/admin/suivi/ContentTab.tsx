/**
 * Onglet « Contenu » : leçon par leçon, combien d'apprenants l'ont ouverte et terminée.
 * Sert à repérer où la cohorte bloque (une leçon très ouverte mais peu terminée).
 */
import { useMemo } from "react";
import { ClipboardCheck, FileText, Radio, Video, HelpCircle } from "lucide-react";

import { Card, Pill } from "@/components/shared";
import { isFrictionLesson, lessonCompletionPercent } from "@/lib/tracking";
import type { LessonStat, SessionTracking } from "@/types/evaluation.type";
import { EmptyNote } from "./shared";

const TYPE_LABELS: Record<LessonStat["type"], string> = {
  VIDEO: "Vidéo", RESOURCE: "Ressource", LIVE: "Live", QUIZ: "Quiz", ASSIGNMENT: "Travail",
};

const TYPE_ICONS: Record<LessonStat["type"], typeof Video> = {
  VIDEO: Video, RESOURCE: FileText, LIVE: Radio, QUIZ: HelpCircle, ASSIGNMENT: ClipboardCheck,
};

interface ModuleGroup {
  id: string;
  title: string;
  lessons: LessonStat[];
}

/** Regroupe en gardant l'ordre du programme (le serveur renvoie les leçons dans l'ordre). */
function groupByModule(stats: LessonStat[]): ModuleGroup[] {
  const groups: ModuleGroup[] = [];
  for (const s of stats) {
    const last = groups[groups.length - 1];
    if (last && last.id === s.moduleId) last.lessons.push(s);
    else groups.push({ id: s.moduleId, title: s.moduleTitle, lessons: [s] });
  }
  return groups;
}

export function ContentTab({ tracking }: { tracking: SessionTracking }) {
  const enrolled = tracking.learners.length;
  const groups = useMemo(() => groupByModule(tracking.lessonStats), [tracking.lessonStats]);
  const friction = tracking.lessonStats.filter(isFrictionLesson);

  if (tracking.lessonStats.length === 0) {
    return (
      <Card radius="stat" className="border border-[#E7E0D4] p-5 lg:p-6">
        <EmptyNote>Le programme de cette formation ne contient pas encore de leçon.</EmptyNote>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {friction.length > 0 && (
        <div role="note" className="rounded-card bg-warning-bg px-5 py-4 text-sm text-warning">
          <strong>{friction.length === 1 ? "Une leçon" : `${friction.length} leçons`} à regarder :</strong>{" "}
          {friction.map((f) => f.title).join(" · ")}. Plus de la moitié de ceux qui l'ouvrent ne la terminent pas.
        </div>
      )}
      {groups.map((g) => (
        <Card key={g.id} radius="stat" className="flex flex-col gap-3 border border-[#E7E0D4] p-5 lg:p-6">
          <h2 className="font-heading text-lg font-bold text-navy">{g.title}</h2>
          <ul className="flex flex-col">
            {g.lessons.map((s) => {
              const Icon = TYPE_ICONS[s.type];
              const done = lessonCompletionPercent(s, enrolled);
              const opened = lessonCompletionPercent({ learnersCompleted: s.learnersStarted }, enrolled);
              const friction = isFrictionLesson(s);
              return (
                <li key={s.lessonId} className="grid grid-cols-[minmax(0,1fr)] items-center gap-2 border-b border-[#E7E0D4] py-3 text-sm last:border-b-0 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)_minmax(0,0.9fr)] md:gap-4">
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                    <span className="min-w-0 truncate font-semibold text-ink">{s.title}</span>
                    <span className="shrink-0 text-xs text-ink-secondary">{TYPE_LABELS[s.type]}</span>
                  </span>
                  <span className="flex flex-col gap-1">
                    {/* Fond = ouverte, avant-plan = terminée : l'écart se voit sans lire les chiffres */}
                    <div
                      role="progressbar"
                      aria-label={`Terminée par ${done} % de la cohorte : ${s.title}`}
                      aria-valuenow={done}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="relative h-2 overflow-hidden rounded-pill bg-[#ECE6DB]"
                    >
                      <div className="absolute inset-y-0 left-0 rounded-pill bg-[#CFC7B8]" style={{ width: `${opened}%` }} />
                      <div className="absolute inset-y-0 left-0 rounded-pill bg-[#1F6B4F]" style={{ width: `${done}%` }} />
                    </div>
                    <span className="text-xs text-ink-secondary">
                      {s.learnersCompleted} sur {enrolled} ont terminé · {s.learnersStarted} l'ont ouverte
                    </span>
                  </span>
                  <span className="md:text-right">
                    {friction ? <Pill variant="warning">Beaucoup abandonnent</Pill> : <span className="font-semibold text-ink">{done} %</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      <p className="px-1 text-xs text-ink-secondary">
        « Terminée » d'une vidéo signifie que l'apprenant l'a marquée comme suivie : le lecteur externe ne remonte pas la durée réellement regardée.
      </p>
    </div>
  );
}
