/**
 * ManualCertificateDialog — « Délivrer un certificat » : pour une personne qui n'est pas dans la base (cohorte terminée avant le suivi,
 * formation donnée hors plateforme). On saisit le nom, la formation, la période… ; le certificat est valide aussitôt. Avec une adresse
 * e-mail, il est envoyé à la personne (case « envoyer maintenant », cochée par défaut) ; sans adresse, l'écran de confirmation donne
 * le lien de vérification à partager.
 * Réservé au droit de dérogation (le serveur le vérifie aussi).
 */
import { useMemo, useState } from "react";
import { Copy, Download, ExternalLink, Linkedin, Loader2 } from "lucide-react";

import { CertificateFormFields, FieldError } from "@/components/admin/CertificateFormFields";
import { errorMessage, ErrorNotice, Field, inputClass, SwitchRow } from "@/components/admin/AdminKit";
import { Button } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useIssueManualCertificate } from "@/hooks/useAdminOps";
import { useToast } from "@/hooks/use-toast";
import { saveBlob } from "@/lib/download";
import { emptyManualCertificate, toPayload, validateManualCertificate, type ManualCertificateForm } from "@/lib/manualCertificate";
import { certificateService } from "@/services/api/certificateService";
import type { AdminCertificate } from "@/services/api/adminOpsService";

const pad = (n: number) => String(n).padStart(2, "0");
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

export function ManualCertificateDialog({ onClose, onIssued }: { onClose: () => void; onIssued?: (c: AdminCertificate) => void }) {
  const { toast } = useToast();
  const issue = useIssueManualCertificate();
  const today = useMemo(todayIso, []);

  const [form, setForm] = useState<ManualCertificateForm>(() => emptyManualCertificate(today));
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [created, setCreated] = useState<AdminCertificate | null>(null);
  /** Adresse à laquelle le message est parti (l'envoi se fait juste après l'enregistrement : on retient l'intention). */
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const errors = validateManualCertificate(form, today);
  const shown = submitted ? errors : {};
  const set = <K extends keyof ManualCertificateForm>(key: K, value: ManualCertificateForm[K]) => setForm((f) => ({ ...f, [key]: value }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (Object.keys(errors).length > 0) return;
    try {
      const payload = toPayload(form);
      const certificate = await issue.mutateAsync(payload);
      setSentTo(payload.email && payload.sendEmail ? payload.email : null);
      setCreated(certificate);
      onIssued?.(certificate);
    } catch (err) {
      setServerError(errorMessage(err, "Le certificat n'a pas pu être délivré."));
    }
  };

  const copy = async (text: string, title: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title }); }
    catch { toast({ title: "Copie impossible", description: text, variant: "destructive" }); }
  };

  const downloadPdf = async (c: AdminCertificate) => {
    setDownloading(true);
    try { saveBlob(await certificateService.downloadPdf(c.publicId), `Certificat-${c.publicId}.pdf`); }
    catch (err) { toast({ title: "Téléchargement impossible", description: errorMessage(err), variant: "destructive" }); }
    finally { setDownloading(false); }
  };

  const another = () => { setCreated(null); setSentTo(null); setSubmitted(false); setServerError(null); setForm(emptyManualCertificate(today)); };

  const hasAddress = form.email.trim() !== "" && !errors.email;

  return (
    <Dialog open onOpenChange={(o) => !o && !issue.isPending && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-callout">
        {created ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-xl font-bold text-navy">Certificat délivré à {created.learnerName}</DialogTitle>
              <DialogDescription className="text-ink-secondary">
                {sentTo
                  ? <>Il est valide dès maintenant et lui est envoyé par e-mail à <strong className="text-ink">{sentTo}</strong>, avec le PDF et le lien de vérification.</>
                  : created.recipientEmail
                    ? <>Il est valide dès maintenant. Aucun e-mail n'est parti : vous pourrez l'envoyer à {created.recipientEmail} depuis la liste des certificats.</>
                    : <>Il est valide dès maintenant. Aucun e-mail n'est parti : partagez le lien ci-dessous avec la personne, ou ajoutez son adresse depuis la liste pour le lui envoyer.</>}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <dl className="grid gap-3 rounded-xl bg-app-bg px-4 py-3 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-ink-secondary">Numéro</dt><dd className="break-all font-semibold text-ink">{created.publicId}</dd></div>
                <div><dt className="text-xs text-ink-secondary">Formation</dt><dd className="font-semibold text-ink">{created.formationTitle}</dd></div>
              </dl>
              <Field label="Lien de vérification à partager" htmlFor="verify-url" hint="Page publique : elle affiche le nom, la formation et la période, et sert de preuve sur LinkedIn.">
                <div className="flex gap-2">
                  <input id="verify-url" readOnly value={created.verifyUrl} className={inputClass} onFocus={(e) => e.currentTarget.select()} />
                  <Button type="button" variant="outline" shape="rounded" onClick={() => void copy(created.verifyUrl, "Lien de vérification copié")}><Copy /> Copier</Button>
                </div>
              </Field>
              <div className="flex flex-wrap gap-2">
                {created.linkedInUrl && (
                  <Button asChild variant="navy" shape="rounded">
                    <a href={created.linkedInUrl} target="_blank" rel="noreferrer"><Linkedin /> Ajouter à LinkedIn</a>
                  </Button>
                )}
                <Button asChild variant="outline" shape="rounded">
                  <a href={created.verifyUrl} target="_blank" rel="noreferrer"><ExternalLink /> Ouvrir la page de vérification</a>
                </Button>
                <Button type="button" variant="outline" shape="rounded" disabled={downloading} onClick={() => void downloadPdf(created)}>
                  {downloading ? <Loader2 className="animate-spin" /> : <Download />} Télécharger le PDF
                </Button>
              </div>
              <p className="text-xs text-ink-secondary">
                Le bouton « Ajouter à LinkedIn » préremplit la certification pour la personne qui l'ouvre : envoyez-lui plutôt le lien de vérification,
                elle choisira « Licences et certifications » et collera le numéro et le lien.
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" shape="rounded" onClick={another}>Délivrer un autre certificat</Button>
              <Button type="button" shape="rounded" onClick={onClose}>Terminer</Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-xl font-bold text-navy">Délivrer un certificat</DialogTitle>
              <DialogDescription className="text-ink-secondary">
                Pour une personne qui n'est pas dans la base ou dont la formation n'est pas enregistrée comme terminée. Aucune condition n'est vérifiée :
                relisez bien le texte, il est figé à la délivrance. L'action est tracée dans le journal d'audit.
              </DialogDescription>
            </DialogHeader>

            <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)} noValidate>
              {serverError && <ErrorNotice>{serverError}</ErrorNotice>}

              <CertificateFormFields
                form={form} setForm={setForm} errors={shown} today={today} autoFocusName
                afterName={(
                  <>
                    <Field label="Adresse e-mail" htmlFor="mc-email"
                      hint="Facultative. Sert uniquement à envoyer le certificat : elle n'apparaît jamais sur la page publique.">
                      <input id="mc-email" type="email" inputMode="email" autoComplete="off" className={inputClass} value={form.email} maxLength={255}
                        placeholder="prenom.nom@exemple.com" aria-invalid={!!shown.email} aria-describedby="mc-email-err"
                        onChange={(e) => set("email", e.target.value)} />
                      <FieldError id="mc-email-err">{shown.email}</FieldError>
                    </Field>
                    {hasAddress && (
                      <SwitchRow label="Envoyer le certificat maintenant"
                        description="La personne reçoit le PDF et le lien de vérification, avec un mot pour le partager sur LinkedIn. Décochez pour l'envoyer plus tard depuis la liste."
                        checked={form.sendNow} onChange={(v) => set("sendNow", v)} />
                    )}
                  </>
                )}
              />

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" shape="rounded" disabled={issue.isPending} onClick={onClose}>Annuler</Button>
                <Button type="submit" shape="rounded" disabled={issue.isPending}>
                  {issue.isPending ? <Loader2 className="animate-spin" /> : hasAddress && form.sendNow ? "Délivrer et envoyer" : "Délivrer le certificat"}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
