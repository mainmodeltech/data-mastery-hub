/**
 * adminOpsService.ts — opérations du back-office : factures, certificats, journal d'e-mails.
 * Contrats : modeltech-backend AdminInvoiceController, AdminCertificateController, AdminEmailLogController.
 * Les réponses sont enveloppées dans ApiResponse<T> (listes paginées : `pagination`).
 */
import type { CertificateUpdatePayload, ManualCertificatePayload } from "@/lib/manualCertificate";
import { httpClient } from "@/services/httpClient";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: Pagination;
}

export interface Pagination { page: number; size: number; totalElements: number; totalPages: number }
export interface Paged<T> { items: T[]; pagination: Pagination }

const paged = <T,>(res: ApiResponse<T[]>, page: number, size: number): Paged<T> => ({
  items: res.data ?? [],
  pagination: res.pagination ?? { page, size, totalElements: res.data?.length ?? 0, totalPages: 1 },
});

// ─── Factures ─────────────────────────────────────────────────────────────────

export type InvoiceStatus = "ISSUED" | "CANCELLED" | string;

export type InvoiceKind = "GLOBAL" | "DEPOSIT" | "BALANCE" | "FULL";

export const INVOICE_KIND_LABELS: Record<InvoiceKind, string> = {
  GLOBAL: "Prestation entière",
  DEPOSIT: "Acompte",
  BALANCE: "Solde",
  FULL: "Paiement total",
};

export interface CreditNote {
  number: string;
  issueDate: string;
  amount: number;
  reason: string;
}

export interface CreditNotePayload {
  reason: string;
  /** Absent : tout ce qui reste de la facture. */
  amount?: number;
  settlement?: string;
}

/** Ventes réglées en une fois, facturées comme les formations. */
export type SaleSource = "coaching-requests" | "simulator/orders";

export interface Invoice {
  source?: "REGISTRATION" | "COACHING" | "SIMULATOR";
  /** Avoirs émis sur cette facture. */
  creditNotes?: CreditNote[];
  kind?: InvoiceKind;
  id: string;
  number: string;
  registrationId: string | null;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string | null;
  buyerName: string;
  buyerContact: string | null;
  buyerEmail: string | null;
  purchaseOrderRef: string | null;
  description: string | null;
  unitAmount: number;
  discountAmount: number | null;
  totalExclVat: number;
  vatAmount: number;
  total: number;
  currency: string;
  cancelledAt: string | null;
  cancelledReason: string | null;
  pdfPath: string;
}

export interface CreateInvoicePayload {
  buyerName?: string;
  buyerContact?: string;
  buyerEmail?: string;
  buyerAddress?: string;
  purchaseOrderRef?: string;
  dueDate?: string;
  notes?: string;
}

export const proformaAdminService = {
  /** Envoie (ou renvoie) la proforma avec le lien de paiement ; retourne son numéro. */
  send: async (registrationId: string): Promise<string> =>
    (await httpClient.post<ApiResponse<string>>(`/admin/registrations/${registrationId}/proforma`)).data,

  pdf: (registrationId: string): Promise<Blob> => httpClient.getBlob(`/admin/registrations/${registrationId}/proforma/pdf`),
};

export const invoiceAdminService = {
  /** Émet la facture et le reçu d'un paiement confirmé et les envoie ; les renvoie s'ils existent déjà. */
  issueForPayment: async (paymentId: string): Promise<{ receiptNumber: string; invoiceNumber: string | null }> =>
    (await httpClient.post<ApiResponse<{ receiptNumber: string; invoiceNumber: string | null }>>(
      `/admin/payments/${encodeURIComponent(paymentId)}/invoice`,
    )).data,

  /** Émet (ou renvoie) la facture et le reçu d'un coaching ou d'une commande payés. */
  sendForSale: async (source: SaleSource, id: string): Promise<{ receiptNumber: string; invoiceNumber: string }> =>
    (await httpClient.post<ApiResponse<{ receiptNumber: string; invoiceNumber: string }>>(
      `/admin/${source}/${encodeURIComponent(id)}/documents`,
    )).data,

  list: async (page = 0, size = 20, status?: string): Promise<Paged<Invoice>> =>
    paged(await httpClient.get<ApiResponse<Invoice[]>>("/admin/invoices", { params: { page, size, status } }), page, size),

  byRegistration: async (registrationId: string): Promise<Invoice[]> =>
    (await httpClient.get<ApiResponse<Invoice[]>>(`/admin/registrations/${registrationId}/invoices`)).data ?? [],

  create: async (registrationId: string, payload: CreateInvoicePayload): Promise<Invoice> =>
    (await httpClient.post<ApiResponse<Invoice>>(`/admin/registrations/${registrationId}/invoice`, payload)).data,

  /** Émet un avoir : sur tout ce qui reste de la facture, ou sur le montant indiqué. */
  cancel: async (number: string, payload: CreditNotePayload): Promise<Invoice> =>
    (await httpClient.post<ApiResponse<Invoice>>(`/admin/invoices/${encodeURIComponent(number)}/cancel`, payload)).data,

  creditNotePdf: (number: string, creditNote: string): Promise<Blob> =>
    httpClient.getBlob(`/admin/invoices/${encodeURIComponent(number)}/credit-notes/${encodeURIComponent(creditNote)}/pdf`),

  sendCreditNote: async (number: string, creditNote: string): Promise<void> => {
    await httpClient.post<ApiResponse<null>>(`/admin/invoices/${encodeURIComponent(number)}/credit-notes/${encodeURIComponent(creditNote)}/send`);
  },

  send: async (number: string, to?: string): Promise<void> => {
    await httpClient.post<ApiResponse<null>>(`/admin/invoices/${encodeURIComponent(number)}/send`, to ? { to } : undefined);
  },

  pdf: (number: string): Promise<Blob> => httpClient.getBlob(`/admin/invoices/${encodeURIComponent(number)}/pdf`),
};

// ─── Certificats ──────────────────────────────────────────────────────────────

export interface AdminCertificate {
  id: string;
  publicId: string;
  /** Vide pour un certificat saisi à la main (`manual`) : la personne n'a pas de compte. */
  learnerId: string | null;
  learnerName: string;
  learnerEmail: string | null;
  formationId: string | null;
  formationTitle: string;
  sessionId: string | null;
  sessionName: string | null;
  /** Saisi à la main, sans compte apprenant : l'e-mail part vers `recipientEmail` s'il est renseigné, sinon on partage le lien. */
  manual: boolean;
  /** Adresse notée pour un certificat saisi à la main (jamais exposée publiquement). */
  recipientEmail?: string | null;
  /** Dernier envoi par e-mail (conservé ici : le journal d'e-mails est purgé). */
  lastEmailedAt?: string | null;
  kind: "REUSSITE" | "PARTICIPATION" | "COACHING";
  periodStart: string | null;
  periodEnd: string | null;
  /** Ce qui est imprimé : sert à préremplir la correction. */
  durationLabel?: string | null;
  skills?: string[];
  includesProject?: boolean;
  honors?: boolean;
  description?: string | null;
  trainerName?: string | null;
  /** Lien « Ajouter à mon profil LinkedIn » (certificats valides). */
  linkedInUrl: string | null;
  issuedAt: string;
  /** Date à laquelle l'apprenant est devenu éligible (certificat « à valider »). */
  eligibleAt?: string | null;
  issuedBy: string | null;
  forced: boolean;
  forceReason: string | null;
  /** PENDING : prêt, en attente de validation (invisible de l'apprenant, aucun e-mail) ; VALID : délivré ; REVOKED. */
  status: "PENDING" | "VALID" | "REVOKED" | string;
  revokedAt: string | null;
  revokedReason: string | null;
  verifyUrl: string;
}

export const certificateAdminService = {
  list: async (page = 0, size = 20, status?: string): Promise<Paged<AdminCertificate>> =>
    paged(await httpClient.get<ApiResponse<AdminCertificate[]>>("/admin/certificates", { params: { page, size, status } }), page, size),

  /** Délivre le certificat d'un apprenant ; `force` + motif pour déroger aux conditions (ADMIN / SUPER_ADMIN). */
  issue: async (sessionId: string, learnerId: string, options: { force?: boolean; reason?: string } = {}): Promise<AdminCertificate> =>
    (await httpClient.post<ApiResponse<AdminCertificate>>(`/admin/sessions/${sessionId}/learners/${learnerId}/certificate`, options)).data,

  /** Délivre un certificat saisi à la main (personne absente de la base) : valide aussitôt ; envoyé par e-mail si une adresse est donnée. Droit de dérogation requis. */
  issueManual: async (payload: ManualCertificatePayload): Promise<AdminCertificate> =>
    (await httpClient.post<ApiResponse<AdminCertificate>>("/admin/certificates/manual", payload)).data,

  /**
   * Corrige ce qui est imprimé sur un certificat déjà délivré (ou à valider) : le numéro et le lien de vérification restent les mêmes,
   * le PDF et la page publique affichent la correction. `resend` renvoie le certificat corrigé. Droit de dérogation requis ; 409 si révoqué.
   */
  update: async (publicId: string, payload: CertificateUpdatePayload): Promise<AdminCertificate> =>
    (await httpClient.put<ApiResponse<AdminCertificate>>(`/admin/certificates/${encodeURIComponent(publicId)}`, payload)).data,

  revoke: async (publicId: string, reason: string): Promise<AdminCertificate> =>
    (await httpClient.post<ApiResponse<AdminCertificate>>(`/admin/certificates/${encodeURIComponent(publicId)}/revoke`, { reason })).data,

  resend: async (publicId: string): Promise<void> => {
    await httpClient.post<ApiResponse<null>>(`/admin/certificates/${encodeURIComponent(publicId)}/resend`);
  },

  /** Ajoute ou corrige l'adresse d'un certificat saisi à la main ; `send` l'envoie aussitôt. Droit de dérogation requis. */
  setEmail: async (publicId: string, email: string, send: boolean): Promise<AdminCertificate> =>
    (await httpClient.put<ApiResponse<AdminCertificate>>(`/admin/certificates/${encodeURIComponent(publicId)}/email`, { email, send })).data,

  /** Envoie à la personne connectée un exemplaire du message (sans rien enregistrer comme envoyé). */
  previewEmail: async (publicId: string): Promise<void> => {
    await httpClient.post<ApiResponse<null>>(`/admin/certificates/${encodeURIComponent(publicId)}/preview-email`);
  },

  /** Valide un certificat « à valider » : il devient visible pour l'apprenant et lui est envoyé par e-mail. */
  validate: async (publicId: string): Promise<AdminCertificate> =>
    (await httpClient.post<ApiResponse<AdminCertificate>>(`/admin/certificates/${encodeURIComponent(publicId)}/validate`, {})).data,

  /** Valide plusieurs certificats ; ceux qui échouent sont listés dans `failed`. */
  validateMany: async (publicIds: string[]): Promise<{ validated: number; failed: string[] }> =>
    (await httpClient.post<ApiResponse<{ validated: number; failed: string[] }>>("/admin/certificates/validate", { publicIds })).data,

  /** PDF d'aperçu (filigrane), réservé à l'équipe. */
  preview: (publicId: string): Promise<Blob> =>
    httpClient.getBlob(`/admin/certificates/${encodeURIComponent(publicId)}/preview`),
};

// ─── Journal d'e-mails ────────────────────────────────────────────────────────

export interface EmailLog {
  id: string;
  type: string;
  recipient: string;
  subject: string;
  status: "SENT" | "FAILED" | "SKIPPED" | string;
  attempts: number | null;
  error: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface MailStatus {
  configured: boolean;
  host: string;
  port: number;
  from: string;
  redirectTo: string | null;
  maxAttempts: number;
  lastSentAt: string | null;
  lastFailureAt: string | null;
  lastError: string | null;
}

export const emailLogAdminService = {
  list: async (page = 0, size = 20, status?: string, type?: string): Promise<Paged<EmailLog>> =>
    paged(await httpClient.get<ApiResponse<EmailLog[]>>("/admin/email-logs", { params: { page, size, status, type } }), page, size),

  status: async (): Promise<MailStatus> =>
    (await httpClient.get<ApiResponse<MailStatus>>("/admin/email-logs/status")).data,

  /** Envoie un e-mail de test (SUPER_ADMIN). */
  sendTest: async (to: string): Promise<{ sent: boolean; deliveredTo: string; message: string }> =>
    (await httpClient.post<ApiResponse<{ sent: boolean; deliveredTo: string; message: string }>>("/admin/email-logs/test", { to })).data,
};
