export type UserRole = "admin" | "learner";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  email_verified_at: string | null;
  profile: unknown;
  created_at: string;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}
