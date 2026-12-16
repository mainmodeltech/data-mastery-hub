import { httpClient } from "@/services/httpClient";
import type { AssignmentOverview } from "@/types/assignment.type";

const path = (lessonId: string) => `/learner/lessons/${lessonId}/assignment`;

/** Travaux à rendre, côté apprenant. Le serveur juge tout (accès, délai, retard) ; aucun mode démonstration. */
export const assignmentService = {
  get: (lessonId: string) => httpClient.get<AssignmentOverview>(path(lessonId)),

  /** Ouvre le travail : c'est ce premier appel qui fait partir le délai. */
  start: (lessonId: string) => httpClient.post<AssignmentOverview>(`${path(lessonId)}/start`),

  upload: (lessonId: string, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return httpClient.post<AssignmentOverview>(`${path(lessonId)}/files`, body);
  },

  removeFile: (lessonId: string, fileId: string) =>
    httpClient.delete<AssignmentOverview>(`${path(lessonId)}/files/${fileId}`),

  submit: (lessonId: string, note: string | null) =>
    httpClient.post<AssignmentOverview>(`${path(lessonId)}/submit`, { note }),
};
