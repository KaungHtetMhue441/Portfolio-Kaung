import { api } from "@/lib/api";
import type { ApiEnvelope, Paginated } from "@/types";

export interface CrudConfig {
  /** API path under /api/v1/admin, e.g. "/projects" */
  endpoint: string;
  /** i18n key under admin.* for the page title */
  titleKey: string;
  /** Table columns: record key → header label key */
  columns: { key: string; label: string }[];
  /** Form fields. `name` is the API field; bilingual pairs use name_en/name_mm. */
  fields: {
    name: string;
    label: string;
    type?: "text" | "textarea" | "number" | "select" | "checkbox" | "datetime" | "date" | "url";
    options?: { value: string; label: string }[];
    required?: boolean;
  }[];
}

export async function adminList<T>(endpoint: string, params?: Record<string, string>): Promise<{ items: T[]; meta?: Paginated<T>["meta"] }> {
  const { data } = await api.get<ApiEnvelope<T[]> | Paginated<T>>(`/api/v1/admin${endpoint}`, { params });
  if ("meta" in data) return { items: data.data, meta: data.meta };
  return { items: (data as ApiEnvelope<T[]>).data };
}

export async function adminGet<T>(endpoint: string): Promise<T> {
  const { data } = await api.get<ApiEnvelope<T>>(`/api/v1/admin${endpoint}`);
  return data.data;
}

export async function adminCreate<T>(endpoint: string, payload: Record<string, unknown>): Promise<T> {
  const { data } = await api.post<ApiEnvelope<T>>(`/api/v1/admin${endpoint}`, payload);
  return data.data;
}

export async function adminUpdate<T>(endpoint: string, payload: Record<string, unknown>): Promise<T> {
  const { data } = await api.put<ApiEnvelope<T>>(`/api/v1/admin${endpoint}`, payload);
  return data.data;
}

export async function adminDelete(endpoint: string): Promise<void> {
  await api.delete(`/api/v1/admin${endpoint}`);
}
