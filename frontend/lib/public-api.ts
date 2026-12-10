import { cache } from "react";

const BASE = process.env.NEXT_PUBLIC_API_URL;

export interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Paginated<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

async function get<T>(path: string, locale: string, params?: Record<string, string>): Promise<T | null> {
  "use cache";
  const url = new URL(`${BASE}/api/v1/public${path}`);
  url.searchParams.set("locale", locale);
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  try {
    const res = await fetch(url.toString(), { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const publicApi = {
  profile: cache((locale: string) => get<Envelope<unknown>>("/profile", locale)),
  skills: cache((locale: string) => get<Envelope<unknown[]>>("/skills", locale)),
  technologies: cache((locale: string) => get<Envelope<unknown[]>>("/technologies", locale)),
  experiences: cache((locale: string) => get<Envelope<unknown[]>>("/experiences", locale)),
  educations: cache((locale: string) => get<Envelope<unknown[]>>("/educations", locale)),
  socialLinks: cache((locale: string) => get<Envelope<unknown[]>>("/social-links", locale)),
  settings: cache((locale: string) => get<Envelope<unknown>>("/settings", locale)),
  projects: cache((locale: string, params?: Record<string, string>) =>
    get<Paginated<unknown>>("/projects", locale, params)
  ),
  project: cache((locale: string, slug: string) =>
    get<Envelope<unknown>>(`/projects/${slug}`, locale)
  ),
  blog: cache((locale: string, params?: Record<string, string>) =>
    get<Paginated<unknown>>("/blog", locale, params)
  ),
  blogPost: cache((locale: string, slug: string) =>
    get<Envelope<unknown>>(`/blog/${slug}`, locale)
  ),
  blogCategories: cache((locale: string) => get<Envelope<unknown[]>>("/blog/categories", locale)),
  blogTags: cache((locale: string) => get<Envelope<unknown[]>>("/blog/tags", locale)),
  courses: cache((locale: string, params?: Record<string, string>) =>
    get<Paginated<unknown>>("/courses", locale, params)
  ),
  course: cache((locale: string, slug: string) =>
    get<Envelope<unknown>>(`/courses/${slug}`, locale)
  ),
  courseCategories: cache((locale: string) => get<Envelope<unknown[]>>("/course-categories", locale)),
};
