/**
 * CertificateEmailDialog — ajoute ou corrige l'adresse e-mail d'un certificat saisi à la main, et l'envoie si on le souhaite.
 * Pour les anciens : on saisit l'adresse après coup, puis on envoie. Réservé au droit de dérogation (le serveur le vérifie aussi).
 */
import { useState } from "react";
import { Loader2 } from "lucide-react";

import { errorMessage, ErrorNotice, Field, inputClass, SwitchRow } from "@/components/admin/AdminKit";
import { Button } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSetCertificateEmail } from "@/hooks/useAdminOps";
import { useToast } from "@/hooks/use-toast";
import { isValidEmail, MAX_EMAIL, normalizeEmail } from "@/lib/manualCertificate";
import type { AdminCertificate } from "@/services/api/adminOpsService";

export function CertificateEmailDialog({ certificate, onClose }: { certificate: AdminCertificate; onClose: () => void }) {
  const { toast } = useToast();
  const setEmail = useSetCertificateEmail();
  const [email, setEmailValue] = useState(certificate.recipientEmail ?? "");
  // Déjà envoyé : on ne coche pas « envoyer » d'office, pour ne pas écrire deux fois à la même personne
  const [send, setSend] = useState(!certificate.lastEmailedAt);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const address = normalizeEmail(email);
  const error = !address ? "L'adresse e-mail est obligatoire."
    : address.length > MAX_EMAIL ? `L'adresse e-mail est trop longue (${MAX_EMAIL} caractères au plus).`
    : !isValidEmail(address) ? "Cette adresse e-mail n'est pas valide (exemple : prenom.nom@exemple.com)." : null;
  const editing = Boolean(certificate.recipientEmail);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (error) return;
    try {
      await setEmail.mutateAsync({ publicId: certificate.publicId, email: address, send });
      toast({ title: send ? "Certificat envoyé" : "Adresse enregistrée", description: send ? `Envoyé à ${address}.` : address });
      onClose();
    } catch (err) {
      setServerError(errorMessage(err, "L'adresse n'a pas pu être enregistrée."));
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !setEmail.isPending && onClose()}>
      <DialogContent className="max-w-md rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">
            {editing ? "Corriger l'adresse e-mail" : "Ajouter une adresse e-mail"}
          </DialogTitle>
          <DialogDescription className="text-ink-secondary">
            Certificat de {certificate.learnerName}. L'adresse sert uniquement à lui envoyer son certificat ; elle n'apparaît jamais sur la page publique.
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)} noValidate>
          {serverError && <ErrorNotice>{serverError}</ErrorNotice>}
          <Field label="Adresse e-mail *" htmlFor="ce-email">
            <input id="ce-email" type="email" inputMode="email" autoFocus autoComplete="off" className={inputClass} value={email} maxLength={255}
              placeholder="prenom.nom@exemple.com" aria-invalid={submitted && !!error} aria-describedby="ce-email-err"
              onChange={(e) => setEmailValue(e.target.value)} />
            {submitted && error && <span id="ce-email-err" role="alert" className="text-xs font-medium text-error">{error}</span>}
          </Field>
          <SwitchRow label="Envoyer le certificat maintenant"
            description={certificate.lastEmailedAt
              ? "Ce certificat a déjà été envoyé une fois : cochez seulement pour l'envoyer de nouveau, à cette adresse."
              : "La personne reçoit le PDF et le lien de vérification, avec un mot pour le partager sur LinkedIn."}
            checked={send} onChange={setSend} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" shape="rounded" disabled={setEmail.isPending} onClick={onClose}>Annuler</Button>
            <Button type="submit" shape="rounded" disabled={setEmail.isPending}>
              {setEmail.isPending ? <Loader2 className="animate-spin" /> : send ? "Enregistrer et envoyer" : "Enregistrer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
