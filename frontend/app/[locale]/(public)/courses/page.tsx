export const instant = false;

/* eslint-disable @next/next/no-img-element */

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicApi } from "@/lib/public-api";
import PublicPageHeading from "@/components/layouts/PublicPageHeading";
import { ArrowRight, ArrowUpRight, BookOpen, GraduationCap, Search, Sparkles } from "lucide-react";

interface Course { id: number; slug: string; title: string; description?: string; thumbnail_url?: string | null; price: number; currency: string; is_free: boolean; level: string; total_lessons: number; total_duration_minutes: number; category?: { name: string; slug: string } | null }

export default async function CoursesPage({ params, searchParams }: PageProps<"/[locale]/courses">) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("courses");
  const [coursesRes, catsRes] = await Promise.all([
    publicApi.courses(locale, { page: String(sp.page ?? 1), search: String(sp.search ?? ""), category: String(sp.category ?? ""), free: sp.free ? "true" : "" }),
    publicApi.courseCategories(locale),
  ]);
  const courses = (coursesRes?.data ?? []) as Course[];
  const categories = (catsRes?.data ?? []) as { id: number; slug: string; name: string }[];
  const meta = coursesRes?.meta;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <PublicPageHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <div className="mb-8 flex flex-col gap-4 border-b border-white/[0.07] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label={t("categories")} className="flex gap-2 overflow-x-auto pb-1 text-xs">
          <Link href="/courses" aria-current={!sp.category && !sp.free ? "page" : undefined} className={`shrink-0 rounded-full border px-3.5 py-2 font-medium transition ${!sp.category && !sp.free ? "border-cyan-200/20 bg-cyan-200/10 text-cyan-100" : "border-white/[0.08] text-slate-400 hover:text-white"}`}>{t("all")}</Link>
          <Link href="/courses?free=true" aria-current={sp.free ? "page" : undefined} className={`shrink-0 rounded-full border px-3.5 py-2 font-medium transition ${sp.free ? "border-cyan-200/20 bg-cyan-200/10 text-cyan-100" : "border-white/[0.08] text-slate-400 hover:text-white"}`}>{t("free")}</Link>
          {categories.map((category) => <Link key={category.id} href={`/courses?category=${category.slug}`} aria-current={sp.category === category.slug ? "page" : undefined} className={`shrink-0 rounded-full border px-3.5 py-2 font-medium transition ${sp.category === category.slug ? "border-cyan-200/20 bg-cyan-200/10 text-cyan-100" : "border-white/[0.08] text-slate-400 hover:text-white"}`}>{category.name}</Link>)}
        </nav>
        <form action={`/${locale}/courses`} className="relative w-full lg:max-w-xs"><Search size={14} className="absolute left-3.5 top-3 text-slate-500" /><input name="search" defaultValue={String(sp.search ?? "")} placeholder={t("search")} className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0d1421] pl-10 pr-3 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" />{sp.category && <input type="hidden" name="category" value={String(sp.category)} />}{sp.free && <input type="hidden" name="free" value="true" />}</form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => <Link key={course.id} href={`/courses/${course.slug}`} className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421] transition hover:-translate-y-1 hover:border-cyan-200/20">
          <div className="relative aspect-[16/10] overflow-hidden bg-[radial-gradient(circle_at_70%_20%,rgba(34,211,238,0.11),transparent_34%),linear-gradient(145deg,#17253a,#0c121d)]">{course.thumbnail_url ? <img src={course.thumbnail_url} alt={course.title} className="size-full object-cover transition duration-500 group-hover:scale-[1.035]" /> : <div className="grid size-full place-items-center text-cyan-100/30"><GraduationCap size={42} strokeWidth={1} /></div>}<div className="absolute left-4 top-4 flex gap-2">{course.category && <span className="rounded-full border border-white/10 bg-[#080e18]/75 px-2.5 py-1 text-[9px] font-semibold text-slate-200">{course.category.name}</span>}<span className="rounded-full border border-white/10 bg-[#080e18]/75 px-2.5 py-1 text-[9px] font-semibold uppercase text-slate-300">{course.level}</span></div><span className="absolute right-4 top-4 grid size-8 place-items-center rounded-full border border-white/15 bg-[#08101b]/65 text-white opacity-0 backdrop-blur transition group-hover:opacity-100"><ArrowUpRight size={14} /></span></div>
          <div className="p-5"><h2 className="line-clamp-2 text-sm font-semibold leading-6 text-white transition group-hover:text-cyan-100">{course.title}</h2>{course.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{course.description}</p>}<div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4"><span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"><BookOpen size={12} />{course.total_lessons} {t("lessons")}</span><span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-200">{course.is_free ? t("free") : `${course.price.toLocaleString()} ${course.currency}`}<ArrowRight size={12} /></span></div></div>
        </Link>)}
      </div>
      {courses.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center"><Sparkles className="mx-auto mb-3 text-slate-600" size={24} /><p className="text-sm text-slate-400">{t("empty")}</p></div>}
      {meta && meta.last_page > 1 && <nav aria-label={t("pagination")} className="mt-10 flex justify-center gap-2">{Array.from({ length: meta.last_page }, (_, i) => i + 1).map((page) => <Link key={page} aria-current={page === meta.current_page ? "page" : undefined} href={`/courses?page=${page}`} className={`grid size-9 place-items-center rounded-lg text-xs font-semibold ${page === meta.current_page ? "bg-cyan-300 text-slate-950" : "border border-white/10 text-slate-400 hover:text-white"}`}>{page}</Link>)}</nav>}
    </main>
  );
}
