/**
 * accountsAdminService.ts — comptes apprenants (/admin/learners) et back-office (/admin/users).
 * Réponses enveloppées dans ApiResponse<T> : on renvoie `data`.
 */
import { httpClient } from "@/services/httpClient";
import { fetchAllPages } from "@/lib/pagination";
import type {
  AdminLearner, AdminUserAccount, LearnerPayload, UserCreatePayload, UserUpdatePayload,
} from "@/types/accounts.type";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: { totalPages: number };
}

export const learnerAdminService = {
  list: (): Promise<AdminLearner[]> =>
    fetchAllPages((page, size) => httpClient.get<ApiResponse<AdminLearner[]>>("/admin/learners", { params: { page, size } })),
  create: async (payload: LearnerPayload): Promise<AdminLearner> =>
    (await httpClient.post<ApiResponse<AdminLearner>>("/admin/learners", payload)).data,
  setActive: async (id: string, active: boolean): Promise<AdminLearner> =>
    (await httpClient.patch<ApiResponse<AdminLearner>>(`/admin/learners/${id}/${active ? "activate" : "deactivate"}`, {})).data,
  resendInvitation: (id: string) => httpClient.post<ApiResponse<unknown>>(`/admin/learners/${id}/resend-invitation`),
};

export const userAdminService = {
  list: (): Promise<AdminUserAccount[]> =>
    fetchAllPages((page, size) => httpClient.get<ApiResponse<AdminUserAccount[]>>("/admin/users", { params: { page, size } })),
  create: async (payload: UserCreatePayload): Promise<AdminUserAccount> =>
    (await httpClient.post<ApiResponse<AdminUserAccount>>("/admin/users", payload)).data,
  update: async (id: string, payload: UserUpdatePayload): Promise<AdminUserAccount> =>
    (await httpClient.put<ApiResponse<AdminUserAccount>>(`/admin/users/${id}`, payload)).data,
  /** Retire la double authentification d'un compte (téléphone perdu) ; le titulaire est prévenu et devra la reconfigurer. */
  resetMfa: async (id: string): Promise<AdminUserAccount> =>
    (await httpClient.post<ApiResponse<AdminUserAccount>>(`/admin/users/${id}/mfa/reset`, {})).data,
};
