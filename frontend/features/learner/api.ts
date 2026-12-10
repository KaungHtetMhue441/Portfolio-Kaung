import { api } from "@/lib/api";
import type { ApiEnvelope } from "@/types";

export interface DashboardStats {
  enrolled_courses: number;
  completed_lessons: number;
  pending_payments: number;
}

export interface Enrollment {
  id: number;
  course_id: number;
  status: string;
  progress_percent: number;
  course: { id: number; slug: string; title: string; thumbnail_url?: string | null };
}

export interface LearnData {
  course: { id: number; title: string };
  sections: {
    id: number;
    title: string;
    lessons: {
      id: number;
      title: string;
      video_url?: string | null;
      duration_minutes: number;
      is_preview: boolean;
      has_access: boolean;
      is_completed: boolean;
      resources?: { id: number; title: string; type: string }[];
    }[];
  }[];
}

export interface Order {
  id: number;
  order_number: string;
  status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  items?: { id: number; title: string; price: number }[];
}

export interface Payment {
  id: number;
  status: string;
  amount: number;
  currency: string;
  method: string;
  created_at: string;
  order?: { id: number; order_number: string };
}

async function get<T>(path: string): Promise<T> {
  const { data } = await api.get(path);
  return data.data as T;
}

export const learnerApi = {
  dashboard: () => get<DashboardStats>("/api/v1/learner/dashboard"),
  enrollments: () => get<Enrollment[]>("/api/v1/learner/enrollments"),
  learn: (courseId: number) => get<LearnData>(`/api/v1/learner/courses/${courseId}/learn`),
  setProgress: (lessonId: number, completed: boolean) =>
    api.post(`/api/v1/learner/lessons/${lessonId}/progress`, { completed }),
  enrollFree: (courseId: number) =>
    api.post(`/api/v1/learner/enrollments`, { course_id: courseId }),
  orders: () => get<Order[]>("/api/v1/learner/orders"),
  order: (id: number) => get<Order>(`/api/v1/learner/orders/${id}`),
  createOrder: (courseId: number) =>
    api.post<ApiEnvelope<Order>>("/api/v1/learner/orders", { course_id: courseId }),
  payments: () => get<Payment[]>("/api/v1/learner/payments"),
  submitPayment: (orderId: number, form: FormData) =>
    api.post(`/api/v1/learner/orders/${orderId}/payments`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};
