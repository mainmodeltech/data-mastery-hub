/**
 * ExtendDueDateDialog — « Prolonger le délai » : nouvelle date limite d'une échéance en attente, avec un motif obligatoire (tracé dans
 * le journal d'audit). Si la personne était suspendue, son accès revient aussitôt et les relances J-7 / J-2 / jour J repartent pour la
 * nouvelle date.
 */
import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { Loader2 } from "lucide-react";

import { errorMessage, ErrorNotice, Field, inputClass } from "@/components/admin/AdminKit";
import { Button } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useExtendDueDate } from "@/hooks/usePayments";
import { useToast } from "@/hooks/use-toast";
import { defaultNewDueDate, minNewDueDate, validateExtension } from "@/lib/extendDeadline";

export interface ExtendTarget {
  paymentId: string;
  who: string;
  formation: string | null;
  installmentNumber: number;
  installmentCount: number;
  dueDate: string | null;
}

const pad = (n: number) => String(n).padStart(2, "0");
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const day = (iso: string) => format(parseISO(iso), "d MMMM yyyy", { locale: fr });

export function ExtendDueDateDialog({ target, onClose }: { target: ExtendTarget; onClose: () => void }) {
  const { toast } = useToast();
  const extend = useExtendDueDate();
  const today = useMemo(todayIso, []);
  const [dueDate, setDueDate] = useState(() => defaultNewDueDate(target.dueDate, today));
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const errors = validateExtension({ dueDate, reason }, target.dueDate, today);
  const shown = submitted ? errors : {};

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (Object.keys(errors).length > 0) return;
    try {
      await extend.mutateAsync({ id: target.paymentId, dueDate, reason: reason.trim() });
      toast({ title: "Date limite prolongée", description: `${target.who} : jusqu'au ${day(dueDate)}.` });
      onClose();
    } catch (err) {
      setServerError(errorMessage(err, "La date limite n'a pas pu être prolongée."));
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !extend.isPending && onClose()}>
      <DialogContent className="max-w-md rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">Prolonger le délai</DialogTitle>
          <DialogDescription className="text-ink-secondary">
            {target.who} · {target.formation ?? "formation"} · échéance {target.installmentNumber}/{target.installmentCount}
            {target.dueDate ? ` · date limite actuelle : ${day(target.dueDate)}` : ""}.
            Si l'accès était suspendu, il revient aussitôt.
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)} noValidate>
          {serverError && <ErrorNotice>{serverError}</ErrorNotice>}
          <Field label="Nouvelle date limite *" htmlFor="ext-date">
            <input id="ext-date" type="date" className={inputClass} value={dueDate} min={minNewDueDate(target.dueDate, today)}
              aria-invalid={!!shown.dueDate} aria-describedby="ext-date-err" onChange={(e) => setDueDate(e.target.value)} />
            {shown.dueDate && <span id="ext-date-err" role="alert" className="text-xs font-medium text-error">{shown.dueDate}</span>}
          </Field>
          <Field label="Motif *" htmlFor="ext-reason" hint="Conservé dans le journal d'audit (ex. « paiement annoncé pour le 15 »).">
            <textarea id="ext-reason" rows={3} autoFocus className={inputClass} value={reason} maxLength={1000}
              aria-invalid={!!shown.reason} aria-describedby="ext-reason-err" onChange={(e) => setReason(e.target.value)} />
            {shown.reason && <span id="ext-reason-err" role="alert" className="text-xs font-medium text-error">{shown.reason}</span>}
          </Field>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" shape="rounded" disabled={extend.isPending} onClick={onClose}>Annuler</Button>
            <Button type="submit" shape="rounded" disabled={extend.isPending}>{extend.isPending ? <Loader2 className="animate-spin" /> : "Prolonger"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
