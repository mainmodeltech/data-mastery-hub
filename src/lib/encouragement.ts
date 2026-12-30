/** Mots adressés à l'apprenant après un quiz — fonctions pures. */

export interface Verdict { title: string; text: string }

export function quizVerdict({ passed, score, passThreshold, attemptsLeft }: {
  passed: boolean; score: number; passThreshold: number; attemptsLeft: number | null;
}): Verdict {
  if (passed) {
    return score >= 100
      ? { title: "Sans faute, bravo !", text: "Toutes vos réponses sont justes." }
      : { title: "Félicitations, quiz réussi !", text: "Continuez sur cette lancée." };
  }
  const missing = Math.max(1, Math.ceil(passThreshold - score));
  const title = missing <= 15 ? "Vous y êtes presque !" : "Pas encore, et c'est normal";
  const gap = `Il vous manque ${missing} point${missing > 1 ? "s" : ""} pour valider.`;
  if (attemptsLeft === 0) return { title, text: `${gap} Vous n'avez plus de tentative : demandez de l'aide à votre formateur.` };
  return { title, text: `${gap} Relisez la leçon, puis réessayez : chaque essai vous fait avancer.` };
}
