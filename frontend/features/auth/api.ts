import axios from "axios";
import { api, getApiError } from "@/lib/api";
import type { ApiEnvelope, User } from "@/types";

let csrfPromise: Promise<void> | null = null;

/**
 * Sanctum SPA auth requires the XSRF-TOKEN cookie before any state-changing
 * request. Axios reads it automatically via xsrfCookieName defaults.
 */
export async function ensureCsrf(): Promise<void> {
  csrfPromise ??= api
    .get("/sanctum/csrf-cookie")
    .then(() => undefined)
    .catch((err) => {
      csrfPromise = null;
      throw err;
    });
  return csrfPromise;
}

/** POST with one automatic retry on 419 (stale CSRF token). */
async function postWithCsrfRetry<T>(path: string, body: unknown): Promise<T> {
  await ensureCsrf();
  try {
    const { data } = await api.post<ApiEnvelope<T>>(path, body);
    return data.data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 419) {
      csrfPromise = null;
      await ensureCsrf();
      const { data } = await api.post<ApiEnvelope<T>>(path, body);
      return data.data;
    }
    throw err;
  }
}

export async function login(email: string, password: string): Promise<User> {
  return postWithCsrfRetry<User>("/api/v1/auth/login", { email, password });
}

export async function register(input: {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<User> {
  return postWithCsrfRetry<User>("/api/v1/auth/register", input);
}

export async function logout(): Promise<void> {
  await postWithCsrfRetry<null>("/api/v1/auth/logout", {});
}

export async function fetchMe(): Promise<User | null> {
  try {
    const { data } = await api.get<ApiEnvelope<User>>("/api/v1/auth/me");
    return data.data;
  } catch {
    return null;
  }
}

export { getApiError };
