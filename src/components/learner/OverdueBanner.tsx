/**
 * OverdueBanner — bandeau rouge affiché sur toutes les pages de l'espace apprenant tant qu'une échéance de paiement est dépassée
 * ou qu'un accès est suspendu. Le verdict vient du serveur (`overdue` de /learner/payments, `suspended` de /learner/enrollments) ;
 * la page « Mes paiements » a déjà son propre encadré rouge, le bandeau n'y est donc pas répété.
 */
import { AlertTriangle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { Button } from "@/components/shared";
import { useLearnerEnrollments, useLearnerPayments } from "@/hooks/useLearner";
import { overdueBanner, suspendedTitles } from "@/lib/paymentStanding";

export function OverdueBanner() {
  const { pathname } = useLocation();
  const payments = useLearnerPayments();
  const enrollments = useLearnerEnrollments();
  const banner = overdueBanner(payments.data, suspendedTitles(enrollments.data));
  if (!banner || pathname.startsWith("/espace/paiements")) return null;

  return (
    <div role="alert" className="mb-5 flex flex-wrap items-center gap-4 rounded-card border border-[#F0B8B4] bg-error-bg px-5 py-4 text-error">
      <AlertTriangle aria-hidden className="h-5 w-5 shrink-0" />
      <div className="flex min-w-0 flex-1 basis-64 flex-col gap-0.5">
        <p className="font-bold">{banner.title}</p>
        {banner.lines.map((line) => <p key={line} className="text-sm">{line}</p>)}
        <p className="text-sm">
          {banner.suspended ? "L'accès est rétabli dès que votre paiement est confirmé." : "Réglez-le dès que possible depuis « Mes paiements »."}
        </p>
      </div>
      <Button asChild variant="navy" shape="rounded" size="sm">
        <Link to="/espace/paiements">Régler maintenant</Link>
      </Button>
    </div>
  );
}
