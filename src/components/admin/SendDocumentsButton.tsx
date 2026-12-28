import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";

import { errorMessage } from "@/components/admin/AdminKit";
import { Button } from "@/components/shared";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { invoiceAdminService, type SaleSource } from "@/services/api/adminOpsService";

/** Coaching ou commande payés : (r)envoie la facture et le reçu. Réservé à qui gère les factures. */
export function SendDocumentsButton({ source, id }: { source: SaleSource; id: string }) {
  const { can } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  if (!can("INVOICES_MANAGE")) return null;

  const send = async () => {
    setBusy(true);
    try {
      const res = await invoiceAdminService.sendForSale(source, id);
      toast({ title: "Facture et reçu envoyés", description: `${res.invoiceNumber} · ${res.receiptNumber}` });
    } catch (err) {
      toast({ title: "Envoi impossible", description: errorMessage(err), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button type="button" size="sm" variant="outline" shape="rounded" className="w-fit" disabled={busy} onClick={() => void send()}>
      {busy ? <Loader2 className="animate-spin" /> : <FileText />}Envoyer facture et reçu
    </Button>
  );
}
