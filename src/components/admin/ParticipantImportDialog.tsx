/**
 * ParticipantImportDialog.tsx — ajout des participants d'une entreprise à une session : fichier, vérification (rien n'est
 * envoyé), puis inscription et e-mails de bienvenue. Aucun paiement individuel.
 */
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

import { ErrorNotice, errorMessage, Field, inputClass } from "@/components/admin/AdminKit";
import { Button, Pill } from "@/components/shared";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { parseParticipantRows, type ParsedParticipants } from "@/lib/import/participantImport";
import { readSpreadsheet, SpreadsheetError } from "@/lib/import/sheet";
import { participantService } from "@/services/api";
import type { ParticipantImportResult, ParticipantRowStatus } from "@/services/api/participantService";

const ROW_STATUS: Record<ParticipantRowStatus, { label: string; pill: "success" | "warning" | "error" | "info" | "neutral" }> = {
  NEW_ACCOUNT: { label: "Nouveau compte", pill: "success" },
  EXISTING_ACCOUNT: { label: "Compte existant", pill: "info" },
  ALREADY_ENROLLED: { label: "Déjà inscrit", pill: "neutral" },
  ERROR: { label: "À corriger", pill: "error" },
};

export function ParticipantImportDialog({
  session, onClose,
}: { session: { id: string; sessionName: string | null; bootcampTitle?: string }; onClose: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [file, setFile] = useState<ParsedParticipants | null>(null);
  const [company, setCompany] = useState("");
  const [accessStartsOn, setAccessStartsOn] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [preview, setPreview] = useState<ParticipantImportResult | null>(null);
  const [error, setError] = useState("");

  /** Toute modification rend la vérification caduque : on n'inscrit que ce qui vient d'être vérifié. */
  const changed = () => { setPreview(null); setError(""); };
  const request = () => ({ company: company.trim(), accessStartsOn, participants: file?.participants ?? [] });

  const readFile = async (picked: File | undefined) => {
    changed();
    setFile(null);
    if (!picked) return;
    try {
      const parsed = parseParticipantRows(await readSpreadsheet(picked));
      if (parsed.error) setError(parsed.error);
      else setFile(parsed);
    } catch (e) {
      setError(e instanceof SpreadsheetError ? e.message : "Impossible de lire ce fichier.");
    }
  };

  const check = useMutation({
    mutationFn: () => participantService.preview(session.id, request()),
    onSuccess: (result) => { setError(""); setPreview(result); },
    onError: (e) => setError(errorMessage(e, "Vérification impossible.")),
  });
  const enroll = useMutation({
    mutationFn: () => participantService.enroll(session.id, request()),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ["admin", "allSessions"] });
      toast({
        title: `${result.toEnroll} participant${result.toEnroll > 1 ? "s" : ""} inscrit${result.toEnroll > 1 ? "s" : ""}`,
        description: result.toEnroll > 0 ? "Les e-mails de bienvenue sont en cours d'envoi." : "Tous étaient déjà inscrits.",
      });
      onClose();
    },
    onError: (e) => { setPreview(null); setError(errorMessage(e, "Inscription impossible.")); },
  });
  const pending = check.isPending || enroll.isPending;

  return (
    <Dialog open onOpenChange={(o) => !o && !pending && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-callout">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold text-navy">Ajouter des participants d'entreprise</DialogTitle>
          <DialogDescription className="text-ink-secondary">
            {session.bootcampTitle ? `${session.bootcampTitle} · ` : ""}{session.sessionName ?? "Session"}. Chaque personne reçoit un e-mail avec son accès, sans paiement à faire.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); check.mutate(); }} className="flex flex-col gap-4">
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <Field label="Liste des participants *" htmlFor="pi-file" hint="Fichier Excel (.xlsx) ou CSV avec les colonnes Prénom, Nom et E-mail. 100 personnes au plus.">
            <input id="pi-file" type="file" accept=".xlsx,.csv,.txt" className={inputClass} disabled={pending} onChange={(e) => readFile(e.target.files?.[0])} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
            <Field label="Entreprise *" htmlFor="pi-company">
              <input id="pi-company" className={inputClass} maxLength={150} value={company} disabled={pending} onChange={(e) => { setCompany(e.target.value); changed(); }} />
            </Field>
            <Field label="Accès aux cours à partir du *" htmlFor="pi-date">
              <input id="pi-date" type="date" required className={inputClass} value={accessStartsOn} disabled={pending} onChange={(e) => { setAccessStartsOn(e.target.value); changed(); }} />
            </Field>
          </div>

          {preview && (
            <div className="flex flex-col gap-3">
              <p role="status" className="text-sm font-semibold text-ink">
                {preview.toEnroll} à inscrire · {preview.alreadyEnrolled} déjà inscrit{preview.alreadyEnrolled > 1 ? "s" : ""} · {preview.errors} à corriger
              </p>
              {preview.errors > 0 && <ErrorNotice>Corrigez le fichier puis choisissez-le de nouveau. Personne n'est inscrit tant qu'une ligne est en erreur.</ErrorNotice>}
              {preview.warning && <p className="rounded-card bg-surface-sand px-4 py-3 text-sm text-ink">{preview.warning}</p>}
              <div className="max-h-64 overflow-auto rounded-card border border-[#E7E0D4]">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-white text-xs text-ink-secondary">
                    <tr><th className="px-3 py-2">Ligne</th><th className="px-3 py-2">Participant</th><th className="px-3 py-2">E-mail</th><th className="px-3 py-2">Résultat</th></tr>
                  </thead>
                  <tbody>
                    {preview.rows.map((r) => (
                      <tr key={r.line} className="border-t border-[#E7E0D4]">
                        <td className="px-3 py-2 text-ink-secondary">{file?.lines[r.line - 1] ?? r.line}</td>
                        <td className="px-3 py-2">{r.firstName} {r.lastName}</td>
                        <td className="break-all px-3 py-2">{r.email}</td>
                        <td className="px-3 py-2">
                          <Pill variant={ROW_STATUS[r.status].pill}>{ROW_STATUS[r.status].label}</Pill>
                          {r.message && <span className="mt-1 block text-xs text-error">{r.message}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" shape="rounded" disabled={pending} onClick={onClose}>Annuler</Button>
            {!preview && (
              <Button type="submit" shape="rounded" disabled={pending || !file || !company.trim()}>
                {check.isPending ? <Loader2 className="animate-spin" /> : "Vérifier la liste"}
              </Button>
            )}
            {preview && (
              <Button type="button" shape="rounded" disabled={pending || preview.errors > 0 || preview.toEnroll === 0} onClick={() => enroll.mutate()}>
                {enroll.isPending ? <Loader2 className="animate-spin" /> : `Inscrire ${preview.toEnroll} et envoyer les e-mails`}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
