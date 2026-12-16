import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { assignmentReviewService } from "@/services/api/assignmentReviewService";
import { EVALUATION_KEYS } from "@/hooks/useEvaluations";
import { STATS_KEYS } from "@/hooks/useAdminStats";
import type { ReviewDecision } from "@/types/assignment.type";

export const ASSIGNMENT_REVIEW_KEYS = {
  queue: (sessionId: string) => ["admin", "assignments", sessionId] as const,
  detail: (sessionId: string, submissionId: string) => ["admin", "assignments", sessionId, submissionId] as const,
};

export function useAssignmentQueue(sessionId: string | undefined) {
  return useQuery({
    queryKey: ASSIGNMENT_REVIEW_KEYS.queue(sessionId ?? ""),
    queryFn: () => assignmentReviewService.queue(sessionId as string),
    enabled: !!sessionId,
    staleTime: 30_000,
  });
}

/** Détail d'un rendu : les liens de téléchargement sont signés pour 15 minutes, on ne les garde pas en cache. */
export function useAssignmentDetail(sessionId: string, submissionId: string | undefined) {
  return useQuery({
    queryKey: ASSIGNMENT_REVIEW_KEYS.detail(sessionId, submissionId ?? ""),
    queryFn: () => assignmentReviewService.detail(sessionId, submissionId as string),
    enabled: !!submissionId,
    staleTime: 0,
  });
}

export function useReviewAssignment(sessionId: string, submissionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ decision, message }: { decision: ReviewDecision; message: string | null }) =>
      assignmentReviewService.review(sessionId, submissionId, decision, message),
    onSuccess: (detail) => {
      qc.setQueryData(ASSIGNMENT_REVIEW_KEYS.detail(sessionId, submissionId), detail);
      qc.invalidateQueries({ queryKey: ASSIGNMENT_REVIEW_KEYS.queue(sessionId) });
      qc.invalidateQueries({ queryKey: EVALUATION_KEYS.tracking(sessionId) });
      qc.invalidateQueries({ queryKey: STATS_KEYS.actions });
    },
  });
}
