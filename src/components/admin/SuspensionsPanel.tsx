/**
 * SuspensionsPanel — page Paiements : les accès concernés par une échéance impayée après sa date limite.
 * Mode ON : accès réellement suspendus. Mode à blanc ou désactivé : accès qui le seraient (rien n'est coupé) : c'est la liste à
 * régulariser (paiement reçu à confirmer, ou prolongation) avant d'activer la suspension. N'apparaît que s'il y a quelqu'un.
 * Actions (droit « gérer les paiements ») : confirmer le paiement reçu, ou prolonger le délai ; l'accès revient aussitôt.
 */
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

import { ConfirmDialog, errorMessage } from "@/components/admin/AdminKit";
import { ExtendDueDateDialog, type ExtendTarget } from "@/components/admin/ExtendDueDateDialog";
import { Button, Card, Pill } from "@/components/shared";
import { useConfirmPayment, useSuspensions } from "@/hooks/usePayments";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { lateLabel } from "@/lib/paymentStanding";
import { formatAmount, type SuspensionRow } from "@/types/payment.type";

const day = (iso: string) => format(parseISO(iso), "d MMM yyyy", { locale: fr });

export function SuspensionsPanel() {
  const { can } = useAuth();
  const canManage = can("PAYMENTS_MANAGE");
  const { toast } = useToast();
  const { data } = useSuspensions();
  const confirm = useConfirmPayment();
  const [extending, setExtending] = useState<ExtendTarget | null>(null);
  const [confirming, setConfirming] = useState<SuspensionRow | null>(null);

  if (!data || data.items.length === 0) return null;
  const n = data.items.length;
  const enforced = data.mode === "ON";
  const title = enforced
    ? `${n} accès suspendu${n > 1 ? "s" : ""}`
    : data.mode === "DRY_RUN"
      ? `Mode à blanc : ${n} accès seraient suspendus`
      : `${n} accès seraient suspendus si la suspension était activée`;

  return (
    <Card radius="stat" className={`flex flex-col gap-3 border p-5 lg:p-6 ${enforced ? "border-[#F0B8B4] bg-error-bg" : "border-[#E7C98A] bg-warning-bg"}`}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className={`font-heading text-xl font-bold ${enforced ? "text-error" : "text-navy"}`}>{title}</h2>
        <Pill variant={enforced ? "error" : "warning"}>{enforced ? "Suspension active" : data.mode === "DRY_RUN" ? "Mode à blanc : rien n'est coupé" : "Suspension désactivée"}</Pill>
      </div>
      <p className="max-w-[70ch] text-sm text-ink-secondary">
        {enforced
          ? "Ces personnes se connectent toujours, mais n'accèdent plus aux cours, vidéos et ressources de la formation concernée. L'accès revient dès que le paiement est confirmé, ou si vous prolongez le délai."
          : "Pour chacune : confirmez le paiement s'il a été reçu hors site, ou prolongez le délai, avant d'activer la suspension."}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.5px] text-ink-secondary">
            <tr>
              <th scope="col" className="py-2 pr-4">Apprenant</th>
              <th scope="col" className="py-2 pr-4">Formation</th>
              <th scope="col" className="py-2 pr-4">Échéance</th>
              <th scope="col" className="py-2 pr-4">Date limite</th>
              <th scope="col" className="py-2 pr-4">Retard</th>
              {canManage && <th scope="col" className="py-2 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.items.map((r) => (
              <tr key={r.paymentId} className="border-t border-black/10 align-top">
                <td className="py-2 pr-4">
                  <div className="font-medium text-ink">{r.learnerName}</div>
                  <div className="text-xs text-ink-secondary">{r.email}</div>
                </td>
                <td className="py-2 pr-4">
                  <div className="text-ink">{r.formationTitle}</div>
                  {r.sessionName && <div className="text-xs text-ink-secondary">{r.sessionName}</div>}
                </td>
                <td className="py-2 pr-4 text-ink">{r.installmentNumber}/{r.installmentCount} · {formatAmount(r.amount, r.currency)}</td>
                <td className="py-2 pr-4 text-ink-secondary">{day(r.dueDate)}</td>
                <td className="py-2 pr-4 font-semibold text-error">{lateLabel(r.daysOverdue)}</td>
                {canManage && (
                  <td className="py-2">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button size="sm" shape="rounded" variant="navy" onClick={() => setConfirming(r)}>Confirmer le paiement</Button>
                      <Button
                        size="sm" shape="rounded" variant="outline"
                        onClick={() => setExtending({
                          paymentId: r.paymentId, who: r.learnerName, formation: r.formationTitle,
                          installmentNumber: r.installmentNumber, installmentCount: r.installmentCount, dueDate: r.dueDate,
                        })}
                      >
                        Prolonger le délai
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {extending && <ExtendDueDateDialog target={extending} onClose={() => setExtending(null)} />}
      <ConfirmDialog
        open={!!confirming}
        onOpenChange={(o) => !o && setConfirming(null)}
        title={`Confirmer le paiement de ${confirming?.learnerName ?? ""} ?`}
        description="Le paiement est enregistré comme reçu et l'accès à la formation revient aussitôt. À faire seulement si l'argent est bien reçu."
        confirmLabel="Confirmer le paiement"
        onConfirm={async () => {
          if (!confirming) return;
          try {
            await confirm.mutateAsync(confirming.paymentId);
            toast({ title: "Paiement confirmé", description: `${confirming.learnerName} : accès rétabli.` });
          } catch (err) {
            toast({ title: "Confirmation impossible", description: errorMessage(err), variant: "destructive" });
          }
        }}
      />
    </Card>
  );
}
