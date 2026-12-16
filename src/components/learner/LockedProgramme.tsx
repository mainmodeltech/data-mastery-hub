/**
 * Programme verrouillé : avant l'ouverture de sa cohorte, l'apprenant voit la structure du cours (modules, leçons, types, durées,
 * date des lives) avec des cadenas. Le serveur ne livre aucun contenu (ni vidéo, ni lien, ni description) : cet écran ne fait que
 * l'afficher. Il remplace le lecteur tant que `LearnerCourse.locked` est vrai.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, CircleHelp, ClipboardCheck, FileText, Lock, Play, Radio } from "lucide-react";

import { Card } from "@/components/shared";
import { LearnerShell } from "@/components/learner/LearnerShell";
import { lessonLabel, lessonTitleWithoutLabel, moduleDurationLabel } from "@/lib/course";
import { formatOpensOn, lockedLessonInfo, opensMessage } from "@/lib/lockedProgramme";
import type { Lesson, LearnerCourse } from "@/types/course.type";
import { cn } from "@/lib/utils";

function TypeIcon({ lesson }: { lesson: Lesson }) {
  const cls = "h-4 w-4 shrink-0 text-ink-secondary";
  if (lesson.type === "QUIZ") return <CircleHelp className={cls} aria-hidden />;
  if (lesson.type === "ASSIGNMENT") return <ClipboardCheck className={cls} aria-hidden />;
  if (lesson.type === "RESOURCE") return <FileText className={cls} aria-hidden />;
  if (lesson.type === "LIVE") return <Radio className={cls} aria-hidden />;
  return <Play className={cls} aria-hidden />;
}

export function LockedProgramme({ course, formationId, lessonId }: { course: LearnerCourse; formationId: string; lessonId?: string }) {
  const { content } = course;
  const modules = content.modules.filter((m) => m.lessons.length > 0);
  const selected = lessonId ? modules.flatMap((m) => m.lessons).find((l) => l.id === lessonId) : undefined;
  const day = formatOpensOn(course.opensOn);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const lessonCount = modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <LearnerShell
      title={content.title}
      description={[course.cohortLabel, course.trainerName && `formateur : ${course.trainerName}`].filter(Boolean).join(" · ")}
      withTabBar={false}
    >
      <div className="flex flex-col gap-5">
        <div role="status" className="flex items-start gap-3 rounded-card bg-info-bg px-5 py-4 text-sm text-navy">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <div className="flex flex-col gap-1">
            <span className="font-bold">Programme verrouillé</span>
            <span>{opensMessage(course.opensOn)}</span>
          </div>
        </div>

        {selected && (
          <Card radius="stat" variant="sand" className="flex flex-col items-start gap-2 p-6">
            <span className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
              <Lock className="h-5 w-5" aria-hidden /> Leçon verrouillée
            </span>
            <p className="font-semibold text-ink">{lessonLabel(selected.title) && `${lessonLabel(selected.title)} · `}{lessonTitleWithoutLabel(selected.title)}</p>
            <p className="text-sm text-ink-secondary">
              {day ? `Disponible le ${day}.` : "Disponible à l'ouverture de la formation."} {lockedLessonInfo(selected)}.
            </p>
          </Card>
        )}

        <Card radius="stat" className="overflow-hidden p-0">
          <div className="flex flex-col gap-1 p-5">
            <h2 className="font-heading text-lg font-bold text-navy">Au programme</h2>
            <span className="text-[0.8125rem] text-ink-secondary">
              {modules.length} module{modules.length > 1 ? "s" : ""} · {lessonCount} élément{lessonCount > 1 ? "s" : ""}
            </span>
          </div>

          {modules.length === 0 && (
            <p className="border-t border-[#E7E0D4] p-5 text-sm text-ink-secondary">Le programme détaillé sera publié par votre formateur avant le démarrage.</p>
          )}

          {modules.map((m) => {
            const open = !collapsed.has(m.id);
            const dur = moduleDurationLabel(m.lessons);
            return (
              <div key={m.id} className="border-t border-[#E7E0D4]">
                <button
                  type="button"
                  onClick={() => toggle(m.id)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-2 px-5 py-3.5 text-left text-sm font-bold text-navy"
                >
                  <span>{m.title}</span>
                  <span className="flex items-center gap-2 text-xs font-normal text-ink-secondary">
                    {m.lessons.length} élément{m.lessons.length > 1 ? "s" : ""}{dur ? ` · ${dur}` : ""}
                    <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden />
                  </span>
                </button>

                {open && (
                  <ul>
                    {m.lessons.map((l) => {
                      const isSelected = l.id === lessonId;
                      return (
                        <li key={l.id}>
                          <Link
                            to={`/espace/formations/${formationId}/lecons/${l.id}`}
                            aria-current={isSelected ? "page" : undefined}
                            className={cn(
                              "flex items-center gap-3 py-3 pl-6 pr-5 text-sm hover:bg-app-bg",
                              isSelected && "bg-error-bg hover:bg-error-bg"
                            )}
                          >
                            <TypeIcon lesson={l} />
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="text-ink">{l.title}</span>
                              <span className="text-xs text-ink-secondary">{lockedLessonInfo(l)}</span>
                            </span>
                            <Lock className="h-4 w-4 shrink-0 text-ink-secondary" aria-label="Verrouillé" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </Card>

        <Link to="/espace" className="w-fit text-sm font-semibold text-navy underline">Retour à mon espace</Link>
      </div>
    </LearnerShell>
  );
}
