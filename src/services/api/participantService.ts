/**
 * participantService.ts — inscription des participants d'une entreprise à une session (sans paiement individuel).
 * Contrat : modeltech-backend AdminSessionParticipantController. Droit « inscription » exigé.
 */
import { httpClient } from "@/services/httpClient";
import type { Participant } from "@/lib/import/participantImport";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ParticipantImportRequest {
  company: string;
  /** « 2027-01-06 » ; les cours sont accessibles à partir de ce jour. */
  accessStartsOn: string;
  participants: Participant[];
}

export type ParticipantRowStatus = "NEW_ACCOUNT" | "EXISTING_ACCOUNT" | "ALREADY_ENROLLED" | "ERROR";

export interface ParticipantImportResult {
  formationTitle: string;
  sessionName: string | null;
  accessStartsOn: string;
  accessEndsOn: string | null;
  applied: boolean;
  toEnroll: number;
  alreadyEnrolled: number;
  errors: number;
  warning: string | null;
  rows: { line: number; firstName: string; lastName: string; email: string; status: ParticipantRowStatus; message: string | null }[];
}

const path = (sessionId: string) => `/admin/sessions/${sessionId}/participants`;

export const participantService = {
  /** Vérifie la liste : rien n'est enregistré, aucun e-mail ne part. */
  preview: (sessionId: string, request: ParticipantImportRequest) =>
    httpClient.post<ApiResponse<ParticipantImportResult>>(`${path(sessionId)}/preview`, request).then((r) => r.data),

  /** Ouvre les accès puis envoie les e-mails de bienvenue. */
  enroll: (sessionId: string, request: ParticipantImportRequest) =>
    httpClient.post<ApiResponse<ParticipantImportResult>>(path(sessionId), request).then((r) => r.data),
};
