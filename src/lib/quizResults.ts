/**
 * quizResults.ts — logique pure de l'affichage des résultats de quiz (libellés, phrases d'aide, tris).
 * Aucune dépendance React : testée avec `node --test` (tests/unit/quizResults.test.ts).
 */
import type {
  AnswerItem, AnswerOutcome, ChoiceStat, DetailQuality, MatrixStatus, QuestionFlag, QuestionStat, QuizResults,
} from "../types/quizResults.type.ts";

export const OUTCOME_LABELS: Record<AnswerOutcome, string> = {
  CORRECT: "Juste",
  WRONG: "Faux",
  UNANSWERED: "Sans réponse",
  NOT_GRADED: "Non notée",
};

export const FLAG_LABELS: Record<QuestionFlag, string> = {
  HARD: "Difficile",
  EASY: "Très facile",
  SUSPECT: "Corrigé à vérifier",
};

export const MATRIX_LABELS: Record<MatrixStatus, string> = {
  PASSED: "Réussi",
  FAILED: "Pas réussi",
  NOT_TRIED: "Pas tenté",
};

export const DISTRIBUTION_LABELS = ["0–19 %", "20–39 %", "40–59 %", "60–79 %", "80–100 %"];

/** Tranche de l'histogramme qui contient le seuil de réussite (pour le marquer à l'écran). */
export function thresholdBucket(threshold: number): number {
  return Math.min(4, Math.max(0, Math.floor(threshold / 20)));
}

/** Pourcentage entier, ou « — » quand la valeur est inconnue. */
export function percentLabel(value: number | null | undefined): string {
  return value == null ? "—" : `${value} %`;
}

/** Les questions ratées ou laissées sans réponse d'abord, pour que l'œil tombe sur ce qui compte. */
export function errorsFirst(items: AnswerItem[]): AnswerItem[] {
  const rank: Record<AnswerOutcome, number> = { WRONG: 0, UNANSWERED: 1, NOT_GRADED: 2, CORRECT: 3 };
  return [...items].sort((a, b) => rank[a.outcome] - rank[b.outcome] || a.number - b.number);
}

export function countMissed(items: AnswerItem[]): number {
  return items.filter((i) => i.outcome === "WRONG" || i.outcome === "UNANSWERED").length;
}

/** Résumé d'une tentative en une phrase : « 12 bonnes réponses sur 15 ». */
export function attemptSummary(correct: number, graded: number): string {
  if (graded === 0) return "Aucune question notée";
  return `${correct} bonne${correct > 1 ? "s" : ""} réponse${correct > 1 ? "s" : ""} sur ${graded}`;
}

export function qualityNote(quality: DetailQuality): string | null {
  if (quality === "RECONSTRUCTED") {
    return "Tentative ancienne : le détail est reconstitué à partir du programme actuel, et il retombe bien sur la note enregistrée.";
  }
  if (quality === "UNAVAILABLE") {
    return "Détail indisponible : les questions ou leur corrigé ont été modifiés depuis cette tentative, le détail serait inexact. La note, elle, reste fiable.";
  }
  return null;
}

/** La réponse fausse la plus choisie (ex æquo : la première), ou null si personne ne s'est trompé. */
export function topWrongChoice(q: Pick<QuestionStat, "choices">): ChoiceStat | null {
  let top: ChoiceStat | null = null;
  for (const c of q.choices) {
    if (!c.correct && c.count > 0 && (top == null || c.count > top.count)) top = c;
  }
  return top;
}

/** Phrase d'explication d'une question, dite simplement : ce qu'on voit, et quoi en faire. */
export function questionHint(q: QuestionStat, minSample: number): string {
  if (q.asked === 0) return "Cette question n'a pas encore été posée.";
  const missed = q.wrong + q.unanswered;
  if (q.asked < minSample) {
    return `Posée ${q.asked} fois seulement : trop peu de réponses pour conclure (il en faut au moins ${minSample}).`;
  }
  const top = topWrongChoice(q);
  if (q.flag === "SUSPECT" && top) {
    return `La réponse « ${top.label} » est choisie ${top.count} fois, plus que la bonne : vérifiez l'énoncé et le corrigé, il y a peut-être une erreur.`;
  }
  if (q.flag === "HARD") {
    return `${missed} réponses sur ${q.asked} sont fausses ou manquantes${top ? `, surtout « ${top.label} » (${top.count})` : ""} : l'énoncé est peut-être ambigu, ou le sujet mal compris.`;
  }
  if (q.flag === "EASY") {
    return "Presque tout le monde répond juste : cette question ne distingue personne, elle peut servir d'échauffement.";
  }
  return `${missed} réponse${missed > 1 ? "s" : ""} sur ${q.asked} fausse${missed > 1 ? "s" : ""} ou manquante${missed > 1 ? "s" : ""} : rien d'anormal.`;
}

/** Questions à regarder en premier (difficiles ou au corrigé douteux). */
export function questionsToWatch(results: Pick<QuizResults, "questions">): QuestionStat[] {
  return results.questions.filter((q) => q.flag === "HARD" || q.flag === "SUSPECT");
}

/** Une phrase pour la tête de page : ce que dit ce quiz de la cohorte. */
export function quizVerdict(r: QuizResults): string {
  if (r.learnersAttempted === 0) return "Personne n'a encore rendu ce quiz.";
  const rate = Math.round((r.learnersPassed * 100) / r.learnersAttempted);
  const watch = questionsToWatch(r).length;
  const base = `${r.learnersPassed} apprenant${r.learnersPassed > 1 ? "s" : ""} sur ${r.learnersAttempted} ${r.learnersPassed > 1 ? "ont" : "a"} réussi (${rate} %).`;
  if (watch === 0) return base;
  return `${base} ${watch} question${watch > 1 ? "s" : ""} à regarder.`;
}

/** Ton de la case d'un tableau apprenants × quiz. Jamais la couleur seule : le texte de la case le dit aussi. */
export function cellTone(status: MatrixStatus): "success" | "warning" | "neutral" {
  return status === "PASSED" ? "success" : status === "FAILED" ? "warning" : "neutral";
}
