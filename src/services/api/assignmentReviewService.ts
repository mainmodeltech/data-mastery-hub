import { httpClient } from "@/services/httpClient";
import type { AssignmentQueueItem, AssignmentReviewDetail, ReviewDecision } from "@/types/assignment.type";

const base = (sessionId: string) => `/admin/sessions/${sessionId}/assignments`;

/** Correction des travaux à rendre, par session (droits : lecture SESSIONS_VIEW, correction SESSIONS_TRACK, vérifiés par le serveur). */
export const assignmentReviewService = {
  queue: async (sessionId: string): Promise<AssignmentQueueItem[]> =>
    (await httpClient.get<AssignmentQueueItem[]>(base(sessionId))) ?? [],

  detail: (sessionId: string, submissionId: string) =>
    httpClient.get<AssignmentReviewDetail>(`${base(sessionId)}/${submissionId}`),

  review: (sessionId: string, submissionId: string, decision: ReviewDecision, message: string | null) =>
    httpClient.post<AssignmentReviewDetail>(`${base(sessionId)}/${submissionId}/review`, { decision, message }),
};
