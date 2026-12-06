import { useQuery } from "@tanstack/react-query";

import { trackingService } from "@/services/trackingService";

export const TRACKING_KEYS = {
  overview: (includeEnded: boolean) => ["admin", "tracking", "overview", { includeEnded }] as const,
  digest: (from: string | undefined) => ["admin", "tracking", "digest", { from: from ?? "last" }] as const,
};

/** Toutes les cohortes en cours : toujours relues à l'ouverture, ce sont des chiffres de pilotage. */
export function useTrackingOverview(includeEnded: boolean) {
  return useQuery({
    queryKey: TRACKING_KEYS.overview(includeEnded),
    queryFn: () => trackingService.getOverview(includeEnded),
    staleTime: 0,
    refetchOnMount: "always",
  });
}

/** Rapport d'une semaine (lundi → dimanche) ; sans date : la dernière semaine écoulée. */
export function useTrackingDigest(from: string | undefined) {
  return useQuery({
    queryKey: TRACKING_KEYS.digest(from),
    queryFn: () => trackingService.getDigest(from, from ? addSixDays(from) : undefined),
    staleTime: 60_000,
  });
}

function addSixDays(from: string): string {
  const d = new Date(`${from}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 6);
  return d.toISOString().slice(0, 10);
}
