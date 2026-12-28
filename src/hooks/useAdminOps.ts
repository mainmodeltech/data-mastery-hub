import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { CertificateUpdatePayload, ManualCertificatePayload } from "@/lib/manualCertificate";
import {
  certificateAdminService,
  emailLogAdminService,
  invoiceAdminService,
  type CreateInvoicePayload,
  type CreditNotePayload,
} from "@/services/api/adminOpsService";

export const OPS_KEYS = {
  invoices: ["admin", "invoices"] as const,
  registrationInvoices: (id: string) => ["admin", "invoices", "registration", id] as const,
  certificates: ["admin", "certificates"] as const,
  emails: ["admin", "email-logs"] as const,
  mailStatus: ["admin", "email-logs", "status"] as const,
};

// ─── Factures ─────────────────────────────────────────────────────────────────

export function useInvoices(page: number, status?: string) {
  return useQuery({
    queryKey: [...OPS_KEYS.invoices, { page, status }],
    queryFn: () => invoiceAdminService.list(page, 20, status),
    placeholderData: (prev) => prev,
  });
}

export function useRegistrationInvoices(registrationId: string | undefined) {
  return useQuery({
    queryKey: OPS_KEYS.registrationInvoices(registrationId ?? ""),
    queryFn: () => invoiceAdminService.byRegistration(registrationId as string),
    enabled: !!registrationId,
  });
}

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ registrationId, payload }: { registrationId: string; payload: CreateInvoicePayload }) =>
      invoiceAdminService.create(registrationId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: OPS_KEYS.invoices }),
  });
}

export function useIssuePaymentDocuments() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paymentId: string) => invoiceAdminService.issueForPayment(paymentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: OPS_KEYS.invoices });
      qc.invalidateQueries({ queryKey: ["admin", "payments"] });
    },
  });
}

export function useCancelInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ number, ...payload }: { number: string } & CreditNotePayload) => invoiceAdminService.cancel(number, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: OPS_KEYS.invoices }),
  });
}

export function useSendInvoice() {
  return useMutation({ mutationFn: ({ number, to }: { number: string; to?: string }) => invoiceAdminService.send(number, to) });
}

// ─── Certificats ──────────────────────────────────────────────────────────────

export function useAdminCertificates(page: number, status?: string) {
  return useQuery({
    queryKey: [...OPS_KEYS.certificates, { page, status }],
    queryFn: () => certificateAdminService.list(page, 20, status),
    placeholderData: (prev) => prev,
  });
}

export function useIssueCertificate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, learnerId, force, reason }: { sessionId: string; learnerId: string; force?: boolean; reason?: string }) =>
      certificateAdminService.issue(sessionId, learnerId, { force, reason }),
    onSuccess: () => qc.invalidateQueries({ queryKey: OPS_KEYS.certificates }),
  });
}

/** Certificat saisi à la main (personne absente de la base) : valide aussitôt, il rejoint la liste et les compteurs. */
export function useIssueManualCertificate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ManualCertificatePayload) => certificateAdminService.issueManual(payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: OPS_KEYS.certificates }); qc.invalidateQueries({ queryKey: ["admin", "stats"] }); },
  });
}

/** Correction d'un certificat : la liste est rafraîchie, la page publique se met à jour d'elle-même (elle est lue à la demande). */
export function useUpdateCertificate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ publicId, payload }: { publicId: string; payload: CertificateUpdatePayload }) => certificateAdminService.update(publicId, payload),
    onSuccess: (_, { publicId }) => {
      qc.invalidateQueries({ queryKey: OPS_KEYS.certificates });
      qc.invalidateQueries({ queryKey: ["certificate", "verify", publicId] });
    },
  });
}

export function useRevokeCertificate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ publicId, reason }: { publicId: string; reason: string }) => certificateAdminService.revoke(publicId, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: OPS_KEYS.certificates }),
  });
}

export function useValidateCertificate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (publicId: string) => certificateAdminService.validate(publicId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: OPS_KEYS.certificates }); qc.invalidateQueries({ queryKey: ["admin", "stats"] }); },
  });
}

export function useValidateCertificates() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (publicIds: string[]) => certificateAdminService.validateMany(publicIds),
    onSuccess: () => { qc.invalidateQueries({ queryKey: OPS_KEYS.certificates }); qc.invalidateQueries({ queryKey: ["admin", "stats"] }); },
  });
}

/** Envoi ou renvoi : la liste est rafraîchie pour afficher la date du dernier envoi. */
export function useResendCertificate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (publicId: string) => certificateAdminService.resend(publicId),
    onSuccess: () => qc.invalidateQueries({ queryKey: OPS_KEYS.certificates }),
  });
}

/** Ajoute ou corrige l'adresse d'un certificat saisi à la main (et l'envoie si `send`). */
export function useSetCertificateEmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ publicId, email, send }: { publicId: string; email: string; send: boolean }) =>
      certificateAdminService.setEmail(publicId, email, send),
    onSuccess: () => qc.invalidateQueries({ queryKey: OPS_KEYS.certificates }),
  });
}

/** Exemplaire du message envoyé à la personne connectée, pour juger le rendu avant d'écrire aux anciens. */
export function useSendCertificatePreviewEmail() {
  return useMutation({ mutationFn: (publicId: string) => certificateAdminService.previewEmail(publicId) });
}

// ─── Journal d'e-mails ────────────────────────────────────────────────────────

export function useEmailLogs(page: number, status?: string, type?: string) {
  return useQuery({
    queryKey: [...OPS_KEYS.emails, { page, status, type }],
    queryFn: () => emailLogAdminService.list(page, 20, status, type),
    placeholderData: (prev) => prev,
  });
}

export function useMailStatus() {
  return useQuery({ queryKey: OPS_KEYS.mailStatus, queryFn: emailLogAdminService.status, staleTime: 30 * 1000 });
}

export function useSendTestEmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (to: string) => emailLogAdminService.sendTest(to),
    onSuccess: () => qc.invalidateQueries({ queryKey: OPS_KEYS.emails }),
  });
}
