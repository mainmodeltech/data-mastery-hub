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

/**
 * Texte de la bannière rouge : le titre, et une ligne de détail par formation suspendue puis par échéance en retard (la plus en retard
 * d'abord). `suspendedTitles` : formations dont l'accès est suspendu (verdict du serveur).
 */
export function overdueBanner(
  items: readonly PaymentLike[] | undefined,
  suspendedTitles: readonly string[] = [],
): { title: string; lines: string[]; suspended: boolean } | null {
  const late = overduePayments(items);
  if (late.length === 0 && suspendedTitles.length === 0) return null;
  const paymentLines = late.map((p) => `${paymentLabel(p)} : ${lateLabel(p.daysOverdue)}`);
  if (suspendedTitles.length > 0) {
    return {
      title: suspendedTitles.length === 1 ? "Votre accès à une formation est suspendu" : `Votre accès à ${suspendedTitles.length} formations est suspendu`,
      lines: [...suspendedTitles.map((t) => `${t} : cours, vidéos et ressources fermés jusqu'au règlement`), ...paymentLines],
      suspended: true,
    };
  }
  return {
    title: late.length === 1 ? "Un paiement est en retard" : `${late.length} paiements sont en retard`,
    lines: paymentLines,
    suspended: false,
  };
}

/** Titres des formations dont l'accès est suspendu. */
export function suspendedTitles(enrollments: readonly { title: string; suspended?: boolean }[] | undefined): string[] {
  return (enrollments ?? []).filter((e) => e.suspended === true).map((e) => e.title);
}

/** Le serveur a refusé l'accès parce qu'une échéance n'est pas réglée (403 avec le code PAYMENT_OVERDUE). */
export function isPaymentOverdueError(error: unknown): boolean {
  const e = error as { status?: number; body?: { validationErrors?: { code?: string } } } | null | undefined;
  return !!e && e.status === 403 && e.body?.validationErrors?.code === "PAYMENT_OVERDUE";
}
