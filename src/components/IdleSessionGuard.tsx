/**
 * IdleSessionGuard — déconnexion pour inactivité (15 minutes), pour le personnel comme pour les apprenants.
 *
 * - Activité = souris, clavier, toucher, défilement, ou une vidéo / un audio en lecture. Elle est partagée entre les onglets.
 * - Tant que la personne est active, la session est renouvelée au plus toutes les 4 minutes (jeton d'accès de 5 minutes).
 * - 2 minutes avant la limite : fenêtre « Toujours là ? » avec compte à rebours.
 * - À la limite : déconnexion, puis la page de connexion l'explique. Un onglet laissé ouvert ne garde donc pas la session en vie,
 *   même si des requêtes d'arrière-plan (compteurs, notifications) continuent de partir.
 * Le serveur applique la même limite sur son jeton de session : fermer l'onglet ne prolonge rien.
 */
import { useCallback, useEffect, useRef, useState } from "react";

import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/shared";
import { useAuth } from "@/hooks/useAuth";
import { countdownLabel, idleState, KEEP_ALIVE_MS, SESSION_IDLE_MINUTES, shouldKeepAlive } from "@/lib/idleSession";
import { refreshAccessToken } from "@/services/httpClient";

/** Lu par la page de connexion pour expliquer la déconnexion. */
export const SESSION_IDLE_KEY = "session_idle";

const SHARED_KEY = "mt-last-activity";
const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "scroll", "touchstart"] as const;

/** Une vidéo ou un audio en lecture compte comme une activité (on regarde un cours sans toucher à la souris). */
function mediaIsPlaying(): boolean {
  return Array.from(document.querySelectorAll<HTMLMediaElement>("video, audio")).some((m) => !m.paused && !m.ended);
}

function readShared(): number {
  try { return Number(localStorage.getItem(SHARED_KEY)) || 0; } catch { return 0; }
}

function writeShared(value: number): void {
  try { localStorage.setItem(SHARED_KEY, String(value)); } catch { /* stockage indisponible : l'activité reste locale à l'onglet */ }
}

export function IdleSessionGuard() {
  const { user, signOut } = useAuth();
  const authenticated = !!user;
  const lastActivity = useRef(Date.now());
  const lastKeepAlive = useRef(Date.now());
  const lastShared = useRef(0);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  const markActive = useCallback(() => {
    const now = Date.now();
    lastActivity.current = now;
    if (now - lastShared.current > 5000) {   // écriture partagée limitée : mouvements de souris très fréquents
      lastShared.current = now;
      writeShared(now);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) { setRemainingMs(null); return; }
    const start = Date.now();
    lastActivity.current = start;
    lastKeepAlive.current = start;
    writeShared(start);

    const check = () => {
      const now = Date.now();
      if (mediaIsPlaying()) markActive();
      const last = Math.max(lastActivity.current, readShared());   // activité d'un autre onglet incluse
      const state = idleState(now, last);

      if (state.status === "expired") {
        try { sessionStorage.setItem(SESSION_IDLE_KEY, "1"); } catch { /* stockage indisponible */ }
        setRemainingMs(null);
        signOut();
        return;
      }
      setRemainingMs(state.status === "warning" ? state.remainingMs : null);

      if (shouldKeepAlive(now, last, lastKeepAlive.current, KEEP_ALIVE_MS)) {
        lastKeepAlive.current = now;
        void refreshAccessToken();   // renouvelle seulement : si la session est déjà terminée, la prochaine requête le constatera
      }
    };

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, markActive, { passive: true }));
    const onVisible = () => { if (document.visibilityState === "visible") check(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", check);
    // Une vérification par seconde : assez fin pour un compte à rebours juste, négligeable en coût
    const timer = window.setInterval(check, 1000);
    check();

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, markActive));
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", check);
      window.clearInterval(timer);
    };
  }, [authenticated, markActive, signOut]);

  if (!authenticated || remainingMs === null) return null;
  return (
    <AlertDialog open>
      <AlertDialogContent className="max-w-md rounded-callout">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-heading text-xl font-bold text-navy">Toujours là ?</AlertDialogTitle>
          <AlertDialogDescription className="text-ink-secondary">
            Pour votre sécurité, vous serez déconnecté dans <strong className="tabular-nums text-ink">{countdownLabel(remainingMs)}</strong> faute
            d'activité ({SESSION_IDLE_MINUTES} minutes sans action).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction asChild>
            <Button type="button" variant="navy" shape="rounded" onClick={() => { markActive(); setRemainingMs(null); }}>Rester connecté</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
