/**
 * trackingService.ts — suivi de toutes les cohortes et rapport hebdomadaire (page /admin/suivi).
 * Pas de données de démonstration : ces écrans n'existent que si le backend les fournit.
 */
import { httpClient } from "./httpClient";
import type { DigestExport, TrackingDigest, TrackingOverview } from "@/types/tracking.type";

export const trackingService = {
  getOverview: (includeEnded: boolean) =>
    httpClient.get<TrackingOverview>("/admin/tracking/overview", { params: { includeEnded } }),

  /** Sans dates, le serveur prend la dernière semaine écoulée (lundi → dimanche). */
  getDigest: (from?: string, to?: string) =>
    httpClient.get<TrackingDigest>("/admin/tracking/digest", { params: { from, to } }),

  /** Fichier à enregistrer : PDF du rapport, CSV par cohorte ou CSV des apprenants à relancer. */
  downloadDigest: (kind: DigestExport, from: string, to: string): Promise<Blob> =>
    kind === "pdf"
      ? httpClient.getBlob("/admin/tracking/digest.pdf", { params: { from, to } })
      : httpClient.getBlob("/admin/tracking/digest.csv", { params: { from, to, kind } }),
};
