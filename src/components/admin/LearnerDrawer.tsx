/**
 * LearnerDrawer — fiche d'un apprenant (panneau latéral) : contact, compte, accès aux sessions avec lien vers
 * son parcours, et actions du compte. S'ouvre depuis les listes, sans quitter la page.
 */
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowRight, Mail, MailPlus, Phone } from "lucide-react";

import { Button, Pill } from "@/components/shared";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { AdminLearner } from "@/types/accounts.type";
import type { AdminEnrollment } from "@/types/payment.type";

export const day = (iso: string | null) => (iso ? format(new Date(iso), "d MMM yyyy", { locale: fr }) : "—");

export const ENROLLMENT_LABELS = { ACTIVE: "Actif", SUSPENDED: "Suspendu", COMPLETED: "Terminé", CANCELLED: "Annulé" } as const;
export const ENROLLMENT_PILL = { ACTIVE: "success", SUSPENDED: "warning", COMPLETED: "info", CANCELLED: "neutral" } as const;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-ink-secondary">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{children}</dd>
    </div>
  );
}

export function LearnerDrawer({
  learner: l, enrollments, canManage, canFollow, busy, onClose, onReinvite, onToggle,
}: {
  learner: AdminLearner | null;
  enrollments: AdminEnrollment[];
  canManage: boolean;
  /** Droit de consulter le suivi d'une session. */
  canFollow: boolean;
  busy: boolean;
  onClose: () => void;
  onReinvite: (l: AdminLearner) => void;
  onToggle: (l: AdminLearner) => void;
}) {
  return (
    <Sheet open={!!l} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        {l && (
          <div className="flex flex-col gap-5">
            <SheetHeader className="text-left">
              <SheetTitle className="font-heading text-xl font-bold text-navy">{l.firstName} {l.lastName}</SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-2">
                <Pill variant={l.active ? "success" : "neutral"}>{l.active ? "Actif" : "Désactivé"}</Pill>
                {!l.passwordSet && <Pill variant="warning">Invitation en attente</Pill>}
              </SheetDescription>
            </SheetHeader>

            <div className="grid gap-1.5 rounded-card bg-app-bg p-4 text-sm">
              <a href={`mailto:${l.email}`} className="flex items-center gap-2 break-all font-semibold text-navy hover:text-cta">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{l.email}
              </a>
              {l.phone && (
                <a href={`tel:${l.phone}`} className="flex items-center gap-2 text-ink hover:text-cta">
                  <Phone className="h-4 w-4 shrink-0 text-navy" aria-hidden="true" />{l.phone}
                </a>
              )}
            </div>

            <dl>
              <Row label="Pays">{l.country || "—"}</Row>
              <Row label="Compte créé le">{day(l.createdAt)}</Row>
              <Row label="Dernière connexion">{l.lastLoginAt ? day(l.lastLoginAt) : "Jamais connecté"}</Row>
            </dl>

            <section className="flex flex-col gap-3 border-t border-[#E7E0D4] pt-4">
              <h3 className="font-heading text-sm font-bold uppercase tracking-[0.6px] text-navy">
                Accès aux formations ({enrollments.length})
              </h3>
              {enrollments.length === 0 && <p className="text-sm text-ink-secondary">Aucun accès ouvert.</p>}
              {enrollments.map((e) => (
                <div key={e.id} className="flex flex-col gap-1.5 rounded-card border border-[#E7E0D4] p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-navy">{e.bootcampTitle ?? "Formation"}</span>
                    <Pill variant={ENROLLMENT_PILL[e.status]}>{ENROLLMENT_LABELS[e.status]}</Pill>
                  </div>
                  <span className="text-ink-secondary">{e.sessionName ?? "Session"} · du {day(e.accessStartsAt)} au {day(e.accessEndsAt)}</span>
                  {canFollow && e.sessionId && (
                    <Link to={`/admin/sessions/${e.sessionId}/apprenants/${e.learnerId}`} className="inline-flex w-fit items-center gap-1.5 font-semibold text-navy hover:text-cta">
                      Voir son parcours <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              ))}
            </section>

            {canManage && (
              <div className="flex flex-wrap gap-2 border-t border-[#E7E0D4] pt-4">
                {!l.passwordSet && (
                  <Button type="button" variant="navy" shape="rounded" size="sm" disabled={busy} onClick={() => onReinvite(l)}>
                    <MailPlus />Renvoyer l'invitation
                  </Button>
                )}
                <Button type="button" variant="outline" shape="rounded" size="sm" disabled={busy} onClick={() => onToggle(l)}>
                  {l.active ? "Désactiver le compte" : "Réactiver le compte"}
                </Button>
              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
