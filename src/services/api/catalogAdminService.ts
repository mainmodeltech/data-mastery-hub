/**
 * catalogAdminService.ts — domaines et partenaires du catalogue (admin).
 * Les réponses sont enveloppées dans ApiResponse<T> : on renvoie directement `data`.
 */
import { httpClient } from "@/services/httpClient";
import type { AdminDomain, AdminPartner, DomainPayload, PartnerPayload } from "@/types/catalogAdmin.type";
import { fetchAllPages } from "@/lib/pagination";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: { totalPages: number };
}

export const domainAdminService = {
  list: (): Promise<AdminDomain[]> =>
    fetchAllPages((page, size) => httpClient.get<ApiResponse<AdminDomain[]>>("/admin/domains", { params: { page, size } })),
  create: async (payload: DomainPayload): Promise<AdminDomain> =>
    (await httpClient.post<ApiResponse<AdminDomain>>("/admin/domains", payload)).data,
  update: async (id: string, payload: Partial<DomainPayload>): Promise<AdminDomain> =>
    (await httpClient.put<ApiResponse<AdminDomain>>(`/admin/domains/${id}`, payload)).data,
  remove: (id: string) => httpClient.delete<void>(`/admin/domains/${id}`),
};

export const partnerAdminService = {
  list: (): Promise<AdminPartner[]> =>
    fetchAllPages((page, size) => httpClient.get<ApiResponse<AdminPartner[]>>("/admin/partners", { params: { page, size } })),
  create: async (payload: PartnerPayload): Promise<AdminPartner> =>
    (await httpClient.post<ApiResponse<AdminPartner>>("/admin/partners", payload)).data,
  update: async (id: string, payload: Partial<PartnerPayload>): Promise<AdminPartner> =>
    (await httpClient.put<ApiResponse<AdminPartner>>(`/admin/partners/${id}`, payload)).data,
  uploadLogo: async (id: string, file: File): Promise<AdminPartner> => {
    const body = new FormData();
    body.append("file", file);
    return (await httpClient.post<ApiResponse<AdminPartner>>(`/admin/partners/${id}/logo`, body)).data;
  },
  remove: (id: string) => httpClient.delete<void>(`/admin/partners/${id}`),
};
