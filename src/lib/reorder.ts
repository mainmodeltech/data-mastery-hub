/**
 * reorder.ts — déplacements d'éléments du programme (modules, leçons, ressources), fonctions pures.
 *
 * Séparées de l'interface (glisser-déposer, boutons) pour être testées sans navigateur : l'interface ne fait que
 * traduire un geste en appel à l'une de ces fonctions. Aucune ne modifie son entrée.
 *
 * Les positions (`order`) sont recalculées par `renumber` ; le serveur les recalcule de toute façon à partir de l'ordre
 * du tableau reçu, elles ne servent ici qu'à l'affichage.
 */
import type { CourseModule, Lesson } from "../types/course.type.ts";

/** Déplace l'élément d'indice `from` à l'indice `to` (même convention que `arrayMove` de dnd-kit). */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= items.length) return items.slice();
  const target = Math.max(0, Math.min(items.length - 1, to));
  const copy = items.slice();
  const [taken] = copy.splice(from, 1);
  copy.splice(target, 0, taken);
  return copy;
}

/** Renumérote `order` de 1 à n selon l'ordre du tableau. */
export function renumber<T extends { order: number }>(items: readonly T[]): T[] {
  return items.map((it, i) => ({ ...it, order: i + 1 }));
}

/** Déplace un module à la place d'un autre (identifiés par leur id). Sans effet si l'un des deux est inconnu. */
export function moveModule(modules: readonly CourseModule[], moduleId: string, overId: string): CourseModule[] {
  const from = modules.findIndex((m) => m.id === moduleId);
  const to = modules.findIndex((m) => m.id === overId);
  if (from < 0 || to < 0) return modules.slice();
  return renumber(moveItem(modules, from, to));
}

/** Où déposer une leçon : devant une autre leçon, ou à la fin d'un module (`beforeLessonId` nul). */
export interface LessonTarget {
  moduleId: string;
  beforeLessonId: string | null;
}

/**
 * Déplace une leçon, dans son module ou vers un autre.
 * - même module, devant une leçon : la leçon prend la place de celle-ci (comme `arrayMove`) ;
 * - autre module, devant une leçon : elle s'insère juste avant ;
 * - `beforeLessonId` nul : à la fin du module cible.
 * Retourne la liste inchangée si la leçon ou la cible n'existe pas.
 */
export function moveLesson(modules: readonly CourseModule[], lessonId: string, target: LessonTarget): CourseModule[] {
  const source = modules.find((m) => m.lessons.some((l) => l.id === lessonId));
  const dest = modules.find((m) => m.id === target.moduleId);
  if (!source || !dest) return modules.slice();
  const lesson = source.lessons.find((l) => l.id === lessonId) as Lesson;

  if (source.id === dest.id) {
    const from = source.lessons.findIndex((l) => l.id === lessonId);
    const to = target.beforeLessonId === null
      ? source.lessons.length - 1
      : source.lessons.findIndex((l) => l.id === target.beforeLessonId);
    if (to < 0) return modules.slice();
    return modules.map((m) => (m.id === source.id ? { ...m, lessons: renumber(moveItem(m.lessons, from, to)) } : m));
  }

  const at = target.beforeLessonId === null ? dest.lessons.length : dest.lessons.findIndex((l) => l.id === target.beforeLessonId);
  if (at < 0) return modules.slice();
  return modules.map((m) => {
    if (m.id === source.id) return { ...m, lessons: renumber(m.lessons.filter((l) => l.id !== lessonId)) };
    if (m.id === dest.id) {
      const lessons = m.lessons.slice();
      lessons.splice(at, 0, lesson);
      return { ...m, lessons: renumber(lessons) };
    }
    return m;
  });
}

/** Déplace une ressource à la place d'une autre dans la même liste (identifiées par leur id). */
export function moveById<T extends { id: string }>(items: readonly T[], id: string, overId: string): T[] {
  const from = items.findIndex((x) => x.id === id);
  const to = items.findIndex((x) => x.id === overId);
  if (from < 0 || to < 0) return items.slice();
  return moveItem(items, from, to);
}
