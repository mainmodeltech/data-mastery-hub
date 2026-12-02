/**
 * SuspensionsPanel — page Paiements : les accès concernés par une échéance impayée après sa date limite.
 * Mode ON : accès réellement suspendus. Mode à blanc ou désactivé : accès qui le seraient (rien n'est coupé) : c'est la liste à
 * régulariser (paiement reçu à confirmer, ou prolongation) avant d'activer la suspension. N'apparaît que s'il y a quelqu'un.
 */
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

import { Card, Pill } from "@/components/shared";
import { useSuspensions } from "@/hooks/usePayments";
import { lateLabel } from "@/lib/paymentStanding";
import { formatAmount } from "@/types/payment.type";

const day = (iso: string) => format(parseISO(iso), "d MMM yyyy", { locale: fr });

export function SuspensionsPanel() {
  const { data } = useSuspensions();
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
          ? "Ces personnes se connectent toujours, mais n'accèdent plus aux cours, vidéos et ressources de la formation concernée. L'accès revient dès que le paiement est confirmé (page Paiements : « Confirmer »)."
          : "Pour chacune : confirmez le paiement s'il a été reçu hors site, ou régularisez avant d'activer la suspension."}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.5px] text-ink-secondary">
            <tr>
              <th scope="col" className="py-2 pr-4">Apprenant</th>
              <th scope="col" className="py-2 pr-4">Formation</th>
              <th scope="col" className="py-2 pr-4">Échéance</th>
              <th scope="col" className="py-2 pr-4">Date limite</th>
              <th scope="col" className="py-2">Retard</th>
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
                <td className="py-2 font-semibold text-error">{lateLabel(r.daysOverdue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
