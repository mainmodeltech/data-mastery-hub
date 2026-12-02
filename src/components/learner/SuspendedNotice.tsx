/**
 * SuspendedNotice — écran affiché à la place d'un cours (ou d'une évaluation) dont l'accès est suspendu parce qu'une échéance de
 * paiement n'a pas été réglée. L'apprenant se connecte toujours : on lui explique, on lui donne le bouton de paiement et un contact.
 * L'accès revient seul dès que l'équipe a confirmé le paiement.
 */
import { LockKeyhole, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/shared";
import { useSiteContent } from "@/hooks/useSiteContent";

export function SuspendedNotice() {
  const company = useSiteContent("site.company").content;
  const whatsapp = company?.whatsappUrl;

  return (
    <div role="alert" className="flex flex-col gap-4 rounded-card border border-[#F0B8B4] bg-error-bg p-6">
      <div className="flex items-center gap-3 text-error">
        <LockKeyhole aria-hidden className="h-6 w-6 shrink-0" />
        <h2 className="font-heading text-xl font-bold">Accès suspendu</h2>
      </div>
      <p className="max-w-[60ch] text-ink">
        Une échéance de paiement n'a pas été réglée dans les délais : l'accès aux cours, vidéos et ressources de cette formation est
        suspendu. Vous pouvez toujours vous connecter et retrouver vos paiements. Dès que votre paiement est confirmé, l'accès est
        rétabli automatiquement.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="navy" shape="rounded">
          <Link to="/espace/paiements">Régler maintenant</Link>
        </Button>
        {whatsapp && (
          <Button asChild variant="outline" shape="rounded">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle />Écrire sur WhatsApp</a>
          </Button>
        )}
        <Button asChild variant="outline" shape="rounded">
          <Link to="/espace">Retour à mon espace</Link>
        </Button>
      </div>
    </div>
  );
}
