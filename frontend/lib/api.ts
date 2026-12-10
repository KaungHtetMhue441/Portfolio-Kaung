import axios, { AxiosError } from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  // Cross-origin SPA: axios only auto-sends X-XSRF-TOKEN for same-origin
  // requests unless this is enabled — required for Sanctum CSRF.
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// Sanctum SPA: on a stale CSRF token (419), refresh the XSRF cookie and retry once.
api.interceptors.response.use(undefined, async (error) => {
  const config = error.config as (typeof error.config & { _csrfRetried?: boolean }) | undefined;
  if (
    axios.isAxiosError(error) &&
    error.response?.status === 419 &&
    config &&
    !config._csrfRetried &&
    config.method &&
    config.method !== "get"
  ) {
    config._csrfRetried = true;
    try {
      await api.get("/sanctum/csrf-cookie");
    } catch {
      // fall through and reject with the original error
    }
    return api.request(config);
  }
  return Promise.reject(error);
});

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string[]>;
}

export function getApiError(error: unknown): {
  message: string;
  errors?: Record<string, string[]>;
} {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorPayload>;
    return {
      message: axiosError.response?.data?.message ?? "Something went wrong.",
      errors: axiosError.response?.data?.errors,
    };
  }
  return { message: "Something went wrong." };
}
