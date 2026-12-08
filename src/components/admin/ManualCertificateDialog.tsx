/**
 * ManualCertificateDialog — « Délivrer un certificat » : pour une personne qui n'est pas dans la base (cohorte terminée avant le suivi,
 * formation donnée hors plateforme). On saisit le nom, la formation, la période… ; le certificat est valide aussitôt. Avec une adresse
 * e-mail, il est envoyé à la personne (case « envoyer maintenant », cochée par défaut) ; sans adresse, l'écran de confirmation donne
 * le lien de vérification à partager.
 * Réservé au droit de dérogation (le serveur le vérifie aussi).
 */
import { useMemo, useState, type ReactNode } from "react";
import { Copy, Download, ExternalLink, Linkedin, Loader2 } from "lucide-react";

import { errorMessage, ErrorNotice, Field, inputClass, SwitchRow } from "@/components/admin/AdminKit";
import { Button, Pill } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useFormations } from "@/hooks/useFormations";
import { useIssueManualCertificate } from "@/hooks/useAdminOps";
import { useToast } from "@/hooks/use-toast";
import { saveBlob } from "@/lib/download";
import {
  emptyManualCertificate, KIND_LABELS, MAX_DESCRIPTION, MAX_SKILLS, parseSkills, printedIntro, printedSentence, toPayload,
  validateManualCertificate, type CertificateKind, type ManualCertificateForm,
} from "@/lib/manualCertificate";
import { certificateService } from "@/services/api/certificateService";
import type { AdminCertificate } from "@/services/api/adminOpsService";

const pad = (n: number) => String(n).padStart(2, "0");
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  return children ? <span id={id} role="alert" className="text-xs font-medium text-error">{children}</span> : null;
}

export function ManualCertificateDialog({ onClose, onIssued }: { onClose: () => void; onIssued?: (c: AdminCertificate) => void }) {
  const { toast } = useToast();
  const issue = useIssueManualCertificate();
  const { data: formations } = useFormations();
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
  const skillCount = parseSkills(form.skills).length;

  const catalogue = useMemo(() => {
    const seen = new Set<string>();
    return (formations ?? []).filter((f) => !seen.has(f.title) && seen.add(f.title));
  }, [formations]);

  /** Choisir une formation du catalogue reprend sa durée ; on peut aussi saisir librement un autre intitulé. */
  const changeTitle = (title: string) => {
    const match = catalogue.find((f) => f.title.toLowerCase() === title.trim().toLowerCase());
    setForm((f) => ({ ...f, formationTitle: title, durationLabel: match?.duration && !f.durationLabel ? match.duration : f.durationLabel }));
  };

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

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm font-semibold text-ink">Type de certificat</legend>
                <div role="radiogroup" aria-label="Type de certificat" className="flex flex-wrap gap-2">
                  {(Object.keys(KIND_LABELS) as CertificateKind[]).map((k) => (
                    <button key={k} type="button" role="radio" aria-checked={form.kind === k} onClick={() => set("kind", k)}
                      className={`rounded-pill border px-4 py-2 text-sm font-semibold transition-colors ${form.kind === k
                        ? "border-navy bg-navy text-white" : "border-[#E7E0D4] bg-white text-ink hover:bg-app-bg"}`}>
                      {KIND_LABELS[k]}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-ink-secondary">
                  {form.kind === "REUSSITE" && "Pour une formation suivie et validée."}
                  {form.kind === "PARTICIPATION" && "Pour une personne qui a participé, sans évaluation de réussite."}
                  {form.kind === "COACHING" && "Pour un accompagnement individuel ou un programme de coaching."}
                </span>
              </fieldset>

              <Field label="Nom complet *" htmlFor="mc-name">
                <input id="mc-name" autoFocus required autoComplete="off" className={inputClass} value={form.recipientName} maxLength={255}
                  aria-invalid={!!shown.recipientName} aria-describedby="mc-name-err" onChange={(e) => set("recipientName", e.target.value)} />
                <FieldError id="mc-name-err">{shown.recipientName}</FieldError>
              </Field>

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

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Formation *" htmlFor="mc-title" hint="Choisissez dans le catalogue ou saisissez librement.">
                  <input id="mc-title" required list="mc-formations" autoComplete="off" className={inputClass} value={form.formationTitle} maxLength={255}
                    aria-invalid={!!shown.formationTitle} aria-describedby="mc-title-err" onChange={(e) => changeTitle(e.target.value)} />
                  <datalist id="mc-formations">{catalogue.map((f) => <option key={f.id} value={f.title} />)}</datalist>
                  <FieldError id="mc-title-err">{shown.formationTitle}</FieldError>
                </Field>
                <Field label="Durée" htmlFor="mc-duration" hint="Ex. « 6 semaines, 48 h ».">
                  <input id="mc-duration" autoComplete="off" className={inputClass} value={form.durationLabel} maxLength={100}
                    aria-invalid={!!shown.durationLabel} aria-describedby="mc-duration-err" onChange={(e) => set("durationLabel", e.target.value)} />
                  <FieldError id="mc-duration-err">{shown.durationLabel}</FieldError>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Début de la formation" htmlFor="mc-start">
                  <input id="mc-start" type="date" className={inputClass} value={form.periodStart} aria-invalid={!!shown.periodStart}
                    aria-describedby="mc-start-err" onChange={(e) => set("periodStart", e.target.value)} />
                  <FieldError id="mc-start-err">{shown.periodStart}</FieldError>
                </Field>
                <Field label="Fin de la formation" htmlFor="mc-end">
                  <input id="mc-end" type="date" className={inputClass} value={form.periodEnd} min={form.periodStart || undefined} aria-invalid={!!shown.periodEnd}
                    aria-describedby="mc-end-err" onChange={(e) => set("periodEnd", e.target.value)} />
                  <FieldError id="mc-end-err">{shown.periodEnd}</FieldError>
                </Field>
                <Field label="Date de délivrance" htmlFor="mc-issued" hint="Aujourd'hui par défaut.">
                  <input id="mc-issued" type="date" className={inputClass} value={form.issuedOn} max={today} aria-invalid={!!shown.issuedOn}
                    aria-describedby="mc-issued-err" onChange={(e) => set("issuedOn", e.target.value)} />
                  <FieldError id="mc-issued-err">{shown.issuedOn}</FieldError>
                </Field>
              </div>

              <Field label="Compétences" htmlFor="mc-skills" hint={`Une par ligne, ${MAX_SKILLS} au plus (${skillCount}/${MAX_SKILLS}). Facultatif.`}>
                <textarea id="mc-skills" rows={3} className={inputClass} value={form.skills} aria-invalid={!!shown.skills}
                  aria-describedby="mc-skills-err" onChange={(e) => set("skills", e.target.value)} />
                <FieldError id="mc-skills-err">{shown.skills}</FieldError>
              </Field>

              <Field label="Formateur" htmlFor="mc-trainer" hint="Signe aux côtés du gérant. Facultatif.">
                <input id="mc-trainer" autoComplete="off" className={inputClass} value={form.trainerName} maxLength={255}
                  aria-invalid={!!shown.trainerName} aria-describedby="mc-trainer-err" onChange={(e) => set("trainerName", e.target.value)} />
                <FieldError id="mc-trainer-err">{shown.trainerName}</FieldError>
              </Field>

              <Field label="Texte libre" htmlFor="mc-description"
                hint={`Remplace la phrase automatique (${form.description.length}/${MAX_DESCRIPTION}). Laissez vide pour la phrase par défaut. Commencez par « pour… ».`}>
                <textarea id="mc-description" rows={3} maxLength={MAX_DESCRIPTION} className={inputClass} value={form.description}
                  aria-invalid={!!shown.description} aria-describedby="mc-description-err" onChange={(e) => set("description", e.target.value)} />
                <FieldError id="mc-description-err">{shown.description}</FieldError>
              </Field>

              {form.kind === "REUSSITE" && (
                <SwitchRow label="Projet final évalué" description="Ajoute « incluant un projet final évalué » sur le certificat."
                  checked={form.includesProject} onChange={(v) => set("includesProject", v)} />
              )}
              <SwitchRow label="Avec honneurs et félicitations" description="Ajoute cette mention à la phrase d'introduction."
                checked={form.honors} onChange={(v) => set("honors", v)} />

              <div className="rounded-xl bg-app-bg px-4 py-3 text-sm">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.5px] text-ink-secondary">Texte imprimé</span>
                  <Pill variant="info">Aperçu</Pill>
                </div>
                <p className="text-xs font-semibold uppercase tracking-[1px] text-cta">Certificat {KIND_LABELS[form.kind].toLowerCase()}</p>
                <p className="text-ink-secondary">{printedIntro(form)}</p>
                <p className="font-heading text-lg font-extrabold text-navy">{form.recipientName.trim() || "…"}</p>
                <p className="text-ink">{printedSentence(form)}</p>
              </div>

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
