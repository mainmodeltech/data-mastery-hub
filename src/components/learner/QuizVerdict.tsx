/**
 * QuizVerdict — retour après l'envoi d'un quiz : une félicitation (avec quelques confettis) ou un encouragement.
 * Joué une seule fois, rien à fermer, aucun mouvement si l'appareil demande à les réduire (voir index.css).
 */
import { Award, Sprout } from "lucide-react";

import { quizVerdict } from "@/lib/encouragement";
import { cn } from "@/lib/utils";

const COLORS = ["#C83C09", "#1F6B4F", "#1A3A5B", "#E0A526"];

/** Positions fixes : le même petit éclat à chaque fois, sans tirage au hasard. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * 2 * Math.PI;
  const distance = 52 + (i % 3) * 18;
  return {
    "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
    "--dy": `${Math.round(Math.sin(angle) * distance)}px`,
    "--r": `${(i % 2 ? 1 : -1) * 220}deg`,
    background: COLORS[i % COLORS.length],
  } as React.CSSProperties;
});

export function QuizVerdict({ passed, score, passThreshold, attemptsLeft }: {
  passed: boolean; score: number; passThreshold: number; attemptsLeft: number | null;
}) {
  const verdict = quizVerdict({ passed, score, passThreshold, attemptsLeft });
  const Icon = passed ? Award : Sprout;
  return (
    <div className="flex flex-col items-center gap-2" role="status">
      <span className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
        {passed && CONFETTI.map((style, i) => <span key={i} className="retour-confetti" style={style} />)}
        <span className={cn("flex h-16 w-16 items-center justify-center rounded-pill", passed ? "retour-pop bg-success-bg text-success" : "retour-monte bg-warning-bg text-warning")}>
          <Icon className="h-8 w-8" />
        </span>
      </span>
      <h2 className="retour-monte font-heading text-2xl font-extrabold text-navy">{verdict.title}</h2>
      <p className="retour-monte max-w-sm text-sm text-ink-secondary">{verdict.text}</p>
    </div>
  );
}
