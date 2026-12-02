/**
 * AccessError — erreur de chargement d'une page de l'espace apprenant. Un accès suspendu pour échéance impayée affiche l'écran
 * « Accès suspendu » (paiement, WhatsApp) ; les autres refus gardent le message du serveur ou un texte par défaut.
 */
import type { ReactNode } from "react";

import { SuspendedNotice } from "@/components/learner/SuspendedNotice";
import { accessMessage } from "@/lib/accessErrors";
import { isPaymentOverdueError } from "@/lib/paymentStanding";

export function AccessError({ error, fallback, children }: { error: unknown; fallback: string; children?: ReactNode }) {
  if (isPaymentOverdueError(error)) return <SuspendedNotice />;
  return (
    <div role="alert" className="rounded-card bg-error-bg px-5 py-4 text-sm text-error">
      {accessMessage(error) ?? fallback}{children}
    </div>
  );
}
