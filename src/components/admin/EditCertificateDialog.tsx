/**
 * EditCertificateDialog — « Modifier » un certificat déjà délivré (ou en attente de validation) : on corrige le nom, la formation, la
 * période, le type, le texte… puis on enregistre. Le numéro et le lien de vérification ne changent pas : le PDF, la page publique et
 * l'image de partage sont recalculés à chaque ouverture, ils affichent donc la correction aussitôt. Si le certificat a déjà été envoyé,
 * on propose de renvoyer la version corrigée (la personne garde sinon l'ancien PDF dans sa boîte).
 * Réservé au droit de dérogation (le serveur le vérifie aussi). Un certificat révoqué ne peut plus être modifié.
 */
import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";

import { CertificateFormFields } from "@/components/admin/CertificateFormFields";
import { errorMessage, ErrorNotice, SwitchRow } from "@/components/admin/AdminKit";
import { Button } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useUpdateCertificate } from "@/hooks/useAdminOps";
import { formFromCertificate, hasChanges, toUpdatePayload, validateManualCertificate, type ManualCertificateForm } from "@/lib/manualCertificate";
import type { AdminCertificate } from "@/services/api/adminOpsService";

const pad = (n: number) => String(n).padStart(2, "0");
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

export function EditCertificateDialog({ certificate, onClose }: { certificate: AdminCertificate; onClose: () => void }) {
  const { toast } = useToast();
  const update = useUpdateCertificate();
  const today = useMemo(todayIso, []);
  const initial = useMemo(() => formFromCertificate(certificate), [certificate]);

  const [form, setForm] = useState<ManualCertificateForm>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const address = certificate.status === "VALID" ? certificate.recipientEmail ?? null : null;
  // Déjà envoyé : la personne a l'ancienne version, on propose par défaut de lui renvoyer la bonne
  const [resend, setResend] = useState<boolean>(!!address && !!certificate.lastEmailedAt);

  const errors = validateManualCertificate(form, today);
  const shown = submitted ? errors : {};
  const changed = hasChanges(initial, form);
  const pending = certificate.status === "PENDING";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (Object.keys(errors).length > 0) return;
    try {
      const sending = resend && !!address;
      await update.mutateAsync({ publicId: certificate.publicId, payload: toUpdatePayload(form, sending) });
      toast({
        title: "Certificat corrigé",
        description: sending
          ? `Le certificat corrigé a été renvoyé à ${address}. Le lien et le PDF affichent déjà la correction.`
          : "Le lien de vérification et le PDF affichent déjà la correction.",
      });
      onClose();
    } catch (err) {
      setServerError(errorMessage(err, "Le certificat n'a pas pu être modifié."));
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !update.isPending && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">Modifier le certificat de {certificate.learnerName}</DialogTitle>
          <DialogDescription className="text-ink-secondary">
            Corrigez ce qui est imprimé, puis enregistrez. Le numéro <strong className="break-all text-ink">{certificate.publicId}</strong> et le
            lien de vérification ne changent pas : {pending
              ? "le PDF reflétera la correction dès la validation."
              : "le PDF et la page publique affichent la correction aussitôt. Le changement est tracé dans le journal d'audit."}
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)} noValidate>
          {serverError && <ErrorNotice>{serverError}</ErrorNotice>}

          <CertificateFormFields form={form} setForm={setForm} errors={shown} today={today} autoFocusName />

          {certificate.status === "VALID" && (
            address ? (
              <SwitchRow label={`Renvoyer le certificat corrigé à ${address}`}
                description={certificate.lastEmailedAt
                  ? "L'ancienne version lui a déjà été envoyée : sans renvoi, il garde l'ancien PDF dans sa boîte."
                  : "Il ne lui a pas encore été envoyé : le premier envoi partira avec la version corrigée."}
                checked={resend} onChange={setResend} />
            ) : (
              <p className="rounded-xl bg-app-bg px-4 py-3 text-xs text-ink-secondary">
                Ce certificat n'a pas d'adresse e-mail : aucun message ne part. Si vous l'avez déjà partagé, le lien montre la version corrigée ;
                un PDF déjà téléchargé reste l'ancien.
              </p>
            )
          )}
          {certificate.status === "VALID" && (
            <p className="text-xs text-ink-secondary">
              Si le certificat a déjà été publié sur LinkedIn, l'aperçu de la publication peut garder l'ancien nom un moment : collez le lien dans
              l'outil « Post Inspector » de LinkedIn pour le rafraîchir.
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            {!changed && <span className="mr-auto text-xs text-ink-secondary">Aucune modification pour l'instant.</span>}
            <Button type="button" variant="outline" shape="rounded" disabled={update.isPending} onClick={onClose}>Annuler</Button>
            <Button type="submit" shape="rounded" disabled={update.isPending || !changed}>
              {update.isPending ? <Loader2 className="animate-spin" /> : resend && address ? "Enregistrer et renvoyer" : "Enregistrer la correction"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
