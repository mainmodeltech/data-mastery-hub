import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { assignmentService } from "@/services/api/assignmentService";
import { COURSE_KEYS } from "@/hooks/useCourse";
import type { AssignmentOverview } from "@/types/assignment.type";

export const ASSIGNMENT_KEYS = {
  one: (lessonId: string) => ["learner", "assignment", lessonId] as const,
};

export function useAssignment(lessonId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ASSIGNMENT_KEYS.one(lessonId ?? ""),
    queryFn: () => assignmentService.get(lessonId as string),
    enabled: !!lessonId && enabled,
    staleTime: 0, // l'échéance et les liens signés (15 min) ne se gardent pas en cache
  });
}

/**
 * Toutes les actions renvoient l'état complet du travail : on le range tel quel dans le cache.
 * Rendre un travail le marque « terminé » côté serveur : on recharge le cours pour débloquer la suite.
 */
export function useAssignmentActions(lessonId: string, formationId: string) {
  const qc = useQueryClient();
  const store = (overview: AssignmentOverview) => qc.setQueryData(ASSIGNMENT_KEYS.one(lessonId), overview);

  const start = useMutation({ mutationFn: () => assignmentService.start(lessonId), onSuccess: store });
  const upload = useMutation({ mutationFn: (file: File) => assignmentService.upload(lessonId, file), onSuccess: store });
  const removeFile = useMutation({ mutationFn: (fileId: string) => assignmentService.removeFile(lessonId, fileId), onSuccess: store });
  const submit = useMutation({
    mutationFn: (note: string | null) => assignmentService.submit(lessonId, note),
    onSuccess: (overview) => {
      store(overview);
      qc.invalidateQueries({ queryKey: COURSE_KEYS.course(formationId) });
      qc.invalidateQueries({ queryKey: COURSE_KEYS.dashboard });
    },
  });
  return { start, upload, removeFile, submit };
}
