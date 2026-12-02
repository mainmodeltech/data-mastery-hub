/**
 * paymentStanding — retard de paiement vu par l'apprenant. Logique pure (sans dépendance), testée avec `node --test`.
 * Le serveur décide de ce qui est « en retard » (échéance en attente dont la date limite est dépassée, jamais un paiement déclaré) :
 * le front ne fait que présenter ce verdict.
 */
export interface PaymentLike {
  id: string;
  formationTitle: string;
  installmentNumber: number;
  installmentCount: number;
  dueDate: string | null;
  status: string;
  overdue?: boolean;
  daysOverdue?: number;
}

/** Échéances en retard, la plus ancienne d'abord. */
export function overduePayments<T extends PaymentLike>(items: readonly T[] | undefined): T[] {
  return (items ?? []).filter((p) => p.overdue === true && p.status === "PENDING").sort((a, b) => (b.daysOverdue ?? 0) - (a.daysOverdue ?? 0));
}

export function lateLabel(days: number | undefined): string {
  const n = Math.max(0, Math.floor(days ?? 0));
  if (n <= 0) return "échéance dépassée";
  return n === 1 ? "1 jour de retard" : `${n} jours de retard`;
}

/** « Power BI — échéance 2/3 » ; sans le « 2/3 » pour un paiement unique. */
export function paymentLabel(p: PaymentLike): string {
  return p.installmentCount > 1 ? `${p.formationTitle} — échéance ${p.installmentNumber}/${p.installmentCount}` : p.formationTitle;
}

/** Texte de la bannière : le titre, et une ligne de détail par échéance (la plus en retard d'abord). */
export function overdueBanner(items: readonly PaymentLike[] | undefined): { title: string; lines: string[] } | null {
  const late = overduePayments(items);
  if (late.length === 0) return null;
  return {
    title: late.length === 1 ? "Un paiement est en retard" : `${late.length} paiements sont en retard`,
    lines: late.map((p) => `${paymentLabel(p)} : ${lateLabel(p.daysOverdue)}`),
  };
}
