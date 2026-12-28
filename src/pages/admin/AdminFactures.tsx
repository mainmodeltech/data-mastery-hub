/**
 * AdminFactures.tsx — factures (par paiement et globales) : liste, PDF, envoi par e-mail, avoirs.
 * Une facture ne se modifie ni ne se supprime : elle se corrige par un avoir, total ou partiel.
 * Une facture est émise à chaque paiement confirmé ; une facture globale se crée depuis une inscription
 * (« Candidatures & paiements » → Inscrits → Facture).
 * Réservé SUPER_ADMIN et ADMIN.
 */
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { FileText, Loader2, Mail, Printer } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { EmptyState, ErrorNotice, errorMessage, Field, inputClass, Pager } from "@/components/admin/AdminKit";
import { Button, Pill } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCancelInvoice, useInvoices, useSendInvoice } from "@/hooks/useAdminOps";
import { useToast } from "@/hooks/use-toast";
import { saveBlob } from "@/lib/download";
import { INVOICE_KIND_LABELS, invoiceAdminService, type Invoice } from "@/services/api/adminOpsService";
import { formatAmount } from "@/types/payment.type";

const day = (iso: string | null | undefined) => (iso ? format(parseISO(iso), "d MMM yyyy", { locale: fr }) : "—");

const FILTERS = [
  { key: "", label: "Toutes" },
  { key: "ISSUED", label: "Émises" },
  { key: "CANCELLED", label: "Annulées" },
];

function SendDialog({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const { toast } = useToast();
  const send = useSendInvoice();
  const [to, setTo] = useState(invoice.buyerEmail ?? "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await send.mutateAsync({ number: invoice.number, to: to.trim() || undefined });
      toast({ title: "Facture envoyée", description: `Facture ${invoice.number} envoyée par e-mail.` });
      onClose();
    } catch (err) {
      toast({ title: "Envoi impossible", description: errorMessage(err), variant: "destructive" });
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !send.isPending && onClose()}>
      <DialogContent className="max-w-md rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">Envoyer la facture {invoice.number}</DialogTitle>
          <DialogDescription className="text-ink-secondary">Le PDF est joint à l'e-mail. Laissez vide pour utiliser l'adresse de facturation.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Destinataire" htmlFor="inv-to">
            <input id="inv-to" type="email" className={inputClass} value={to} onChange={(e) => setTo(e.target.value)} placeholder="facturation@entreprise.sn" />
          </Field>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" shape="rounded" disabled={send.isPending} onClick={onClose}>Annuler</Button>
            <Button type="submit" variant="navy" shape="rounded" disabled={send.isPending}>
              {send.isPending ? <Loader2 className="animate-spin" /> : "Envoyer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const credited = (inv: Invoice) => (inv.creditNotes ?? []).reduce((sum, n) => sum + n.amount, 0);

function CreditNoteDialog({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const { toast } = useToast();
  const issue = useCancelInvoice();
  const remaining = invoice.total - credited(invoice);
  const [amount, setAmount] = useState(String(remaining));
  const [reason, setReason] = useState("");
  const [settlement, setSettlement] = useState("");
  const value = Number(amount);
  const valid = reason.trim() !== "" && Number.isInteger(value) && value > 0 && value <= remaining;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    try {
      await issue.mutateAsync({
        number: invoice.number, reason: reason.trim(), amount: value, settlement: settlement.trim() || undefined,
      });
      toast({ title: "Avoir émis", description: `Avoir sur la facture ${invoice.number}.` });
      onClose();
    } catch (err) {
      toast({ title: "Avoir impossible", description: errorMessage(err), variant: "destructive" });
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !issue.isPending && onClose()}>
      <DialogContent className="max-w-md rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">Avoir sur la facture {invoice.number}</DialogTitle>
          <DialogDescription className="text-ink-secondary">
            La facture reste conservée. L'avoir est envoyé au client par e-mail. Cette action est définitive.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Montant annulé" htmlFor="cn-amount" hint={`Au plus ${formatAmount(remaining, invoice.currency)}. Le montant entier annule la facture.`}>
            <input id="cn-amount" type="number" inputMode="numeric" min={1} max={remaining} step={1} required className={inputClass} value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Motif" htmlFor="cn-reason" hint="Il figure sur l'avoir.">
            <input id="cn-reason" required maxLength={1000} className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Erreur de montant, annulation, réduction accordée…" />
          </Field>
          <Field label="Que devient la somme ? (facultatif)" htmlFor="cn-settlement">
            <input id="cn-settlement" maxLength={500} className={inputClass} value={settlement} onChange={(e) => setSettlement(e.target.value)} placeholder="remboursé par Wave le 5 janvier" />
          </Field>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" shape="rounded" disabled={issue.isPending} onClick={onClose}>Fermer</Button>
            <Button type="submit" variant="navy" shape="rounded" disabled={!valid || issue.isPending}>
              {issue.isPending ? <Loader2 className="animate-spin" /> : "Émettre l'avoir"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminFactures() {
  const { toast } = useToast();
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState("");
  const { data, isLoading, isError } = useInvoices(page, status || undefined);
  const [sending, setSending] = useState<Invoice | null>(null);
  const [cancelling, setCancelling] = useState<Invoice | null>(null);
  const [busyPdf, setBusyPdf] = useState<string | null>(null);

  const openPdf = async (invoice: Invoice) => {
    setBusyPdf(invoice.number);
    try {
      saveBlob(await invoiceAdminService.pdf(invoice.number), `Facture-${invoice.number}.pdf`);
    } catch (err) {
      toast({ title: "Téléchargement impossible", description: errorMessage(err), variant: "destructive" });
    } finally {
      setBusyPdf(null);
    }
  };

  const downloadCreditNote = async (invoice: Invoice, number: string) => {
    try {
      saveBlob(await invoiceAdminService.creditNotePdf(invoice.number, number), `Avoir-${number}.pdf`);
    } catch (err) {
      toast({ title: "Téléchargement impossible", description: errorMessage(err), variant: "destructive" });
    }
  };

  const sendCreditNote = async (invoice: Invoice, number: string) => {
    try {
      await invoiceAdminService.sendCreditNote(invoice.number, number);
      toast({ title: "Avoir envoyé", description: `Avoir ${number} envoyé par e-mail.` });
    } catch (err) {
      toast({ title: "Envoi impossible", description: errorMessage(err), variant: "destructive" });
    }
  };

  const invoices = data?.items ?? [];

  return (
    <AdminLayout title="Factures" description="Une facture par paiement confirmé, et les factures globales des entreprises">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer les factures">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={status === f.key}
              onClick={() => { setStatus(f.key); setPage(0); }}
              className={status === f.key ? "rounded-pill bg-navy px-4 py-2 text-sm font-semibold text-white" : "rounded-pill border border-[#D6CEC0] bg-white px-4 py-2 text-sm text-ink-secondary"}
            >
              {f.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-ink-secondary" /></div>
        ) : isError ? (
          <ErrorNotice>Impossible de charger les factures.</ErrorNotice>
        ) : invoices.length === 0 ? (
          <EmptyState title="Aucune facture" text="Les factures apparaissent ici dès qu'un paiement est confirmé." />
        ) : (
          <div className="overflow-x-auto rounded-card border border-[#E7E0D4] bg-white">
            <table className="w-full min-w-[940px] text-left text-sm">
              <thead className="border-b border-[#E7E0D4] bg-app-bg text-xs uppercase tracking-[0.5px] text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">N°</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Nature</th>
                  <th className="px-4 py-3">Émise</th>
                  <th className="px-4 py-3">Échéance</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-[#E7E0D4] last:border-b-0">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-navy">{inv.number}</div>
                      {(inv.creditNotes ?? []).map((n) => (
                        <div key={n.number} className="mt-1 flex items-center gap-2 whitespace-nowrap text-xs text-ink-secondary" title={n.reason}>
                          <span>{n.number} · −{formatAmount(n.amount, inv.currency)}</span>
                          <button type="button" className="rounded p-1 hover:text-navy" onClick={() => void downloadCreditNote(inv, n.number)} aria-label={`PDF de l'avoir ${n.number}`}>
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" className="rounded p-1 hover:text-navy" onClick={() => void sendCreditNote(inv, n.number)} aria-label={`Envoyer l'avoir ${n.number}`}>
                            <Mail className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">{inv.buyerName}</div>
                      {inv.purchaseOrderRef && <div className="text-xs text-ink-secondary">BC {inv.purchaseOrderRef}</div>}
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">
                      {inv.kind ? INVOICE_KIND_LABELS[inv.kind] : "—"}
                      {inv.source === "COACHING" && <div className="text-xs">Coaching</div>}
                      {inv.source === "SIMULATOR" && <div className="text-xs">Simulateur</div>}
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{day(inv.issueDate)}</td>
                    <td className="px-4 py-3 text-ink-secondary">{day(inv.dueDate)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatAmount(inv.total, inv.currency)}</td>
                    <td className="px-4 py-3">
                      {inv.status === "CANCELLED"
                        ? <Pill variant="neutral" title={inv.cancelledReason ?? undefined}>Annulée</Pill>
                        : <Pill variant="success">Émise</Pill>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button type="button" variant="outline" shape="rounded" size="sm" disabled={busyPdf === inv.number} onClick={() => void openPdf(inv)} aria-label={`PDF de la facture ${inv.number}`}>
                          {busyPdf === inv.number ? <Loader2 className="animate-spin" /> : <Printer />} PDF
                        </Button>
                        {inv.status !== "CANCELLED" && (
                          <>
                            <Button type="button" variant="outline" shape="rounded" size="sm" onClick={() => setSending(inv)}><Mail /> Envoyer</Button>
                            <Button type="button" variant="outline" shape="rounded" size="sm" className="border-transparent text-error" onClick={() => setCancelling(inv)}>Avoir</Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && <Pager page={data.pagination.page} totalPages={data.pagination.totalPages} totalElements={data.pagination.totalElements} onChange={setPage} />}
        <p className="flex items-center gap-2 text-xs text-ink-secondary"><FileText className="h-4 w-4" /> Une facture ne se supprime pas : corrigez-la par un avoir, puis émettez-en une nouvelle si nécessaire.</p>
      </div>

      {sending && <SendDialog invoice={sending} onClose={() => setSending(null)} />}
      {cancelling && <CreditNoteDialog invoice={cancelling} onClose={() => setCancelling(null)} />}
    </AdminLayout>
  );
}
