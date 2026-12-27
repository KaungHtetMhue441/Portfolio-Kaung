export const instant = false;

/* eslint-disable @next/next/no-img-element */

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { publicApi } from "@/lib/public-api";
import EnrollButton from "./EnrollButton";
import { ArrowLeft, BookOpen, CheckCircle2, Clock3, Play, Sparkles } from "lucide-react";

interface CourseDetail { id: number; slug: string; title: string; description?: string; thumbnail_url?: string | null; price: number; currency: string; is_free: boolean; level: string; total_lessons: number; total_duration_minutes: number; category?: { name: string } | null; curriculum?: { id: number; title: string; lessons: { id: number; title: string; duration_minutes: number; is_preview: boolean }[] }[] }

export default async function CourseDetailPage({ params }: PageProps<"/[locale]/courses/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("courses");
  const response = await publicApi.course(locale, slug);
  if (!response) notFound();
  const course = response.data as CourseDetail;
  const duration = Math.round(course.total_duration_minutes / 60 * 10) / 10;

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
      <Link href="/courses" className="mb-7 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-[11px] font-medium text-slate-400 transition hover:border-cyan-200/20 hover:text-cyan-100"><ArrowLeft size={13} />{t("backToCourses")}</Link>
      <section className="grid overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421] lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
          <div className="flex flex-wrap items-center gap-2 text-[10px]">{course.category && <span className="rounded-full border border-cyan-200/15 bg-cyan-200/[0.05] px-3 py-1 font-semibold text-cyan-100">{course.category.name}</span>}<span className="rounded-full border border-white/10 px-3 py-1 font-semibold uppercase tracking-wider text-slate-400">{course.level}</span></div>
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">{course.title}</h1>
          {course.description && <p className="mt-4 max-w-xl whitespace-pre-line text-sm leading-7 text-slate-400">{course.description}</p>}
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-500"><span className="inline-flex items-center gap-1.5"><BookOpen size={13} className="text-cyan-300/80" />{course.total_lessons} {t("lessons")}</span>{duration > 0 && <span className="inline-flex items-center gap-1.5"><Clock3 size={13} className="text-cyan-300/80" />{duration}h</span>}<span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} className="text-cyan-300/80" />{course.level}</span></div>
        </div>
        <div className="relative min-h-[260px] bg-[radial-gradient(circle_at_65%_30%,rgba(34,211,238,0.14),transparent_38%),linear-gradient(145deg,#17253a,#0b111b)] lg:min-h-[400px]">{course.thumbnail_url ? <img src={course.thumbnail_url} alt={course.title} className="absolute inset-0 size-full object-cover" /> : <div className="absolute inset-0 grid place-items-center text-cyan-100/35"><GraduationCapIcon /></div>}<div className="absolute inset-0 bg-gradient-to-t from-[#080e18]/45 to-transparent" /><span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#080e18]/75 px-3.5 py-2 text-[10px] font-semibold text-slate-200 backdrop-blur"><Sparkles size={13} className="text-cyan-300" />{t("learnAtYourPace")}</span></div>
      </section>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-5 flex items-end justify-between"><div><p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-300">{t("courseContents")}</p><h2 className="text-xl font-semibold text-white">{t("curriculum")}</h2></div><span className="text-[10px] text-slate-500">{course.total_lessons} {t("lessons")}</span></div>
          <div className="space-y-3">{course.curriculum?.map((section, index) => <details key={section.id} open={index === 0} className="group overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4"><span className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-lg bg-white/[0.04] text-[10px] font-bold text-cyan-200">{String(index + 1).padStart(2, "0")}</span><span><span className="block text-xs font-semibold text-slate-200">{section.title}</span><span className="mt-1 block text-[10px] text-slate-600">{section.lessons.length} {t("lessons")}</span></span></span><span className="text-xs text-slate-500 transition group-open:rotate-180">⌄</span></summary><ul className="border-t border-white/[0.06] px-5 py-2">{section.lessons.map((lesson) => <li key={lesson.id} className="flex items-center gap-3 border-b border-white/[0.04] py-3 last:border-0"><span className={`grid size-7 shrink-0 place-items-center rounded-lg ${lesson.is_preview ? "bg-cyan-300/10 text-cyan-200" : "bg-white/[0.035] text-slate-500"}`}>{lesson.is_preview ? <Play size={12} /> : <BookOpen size={12} />}</span><span className="min-w-0 flex-1 truncate text-xs text-slate-400">{lesson.title}</span>{lesson.duration_minutes > 0 && <span className="shrink-0 text-[10px] text-slate-600">{lesson.duration_minutes}m</span>}{lesson.is_preview && <span className="shrink-0 rounded-full border border-cyan-200/15 px-2 py-0.5 text-[9px] font-semibold text-cyan-200">{t("preview")}</span>}</li>)}</ul></details>)}</div>
        </section>

        <aside className="rounded-2xl border border-white/[0.08] bg-[#0d1421] p-5 sm:p-6 lg:sticky lg:top-24">
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">{t("enrollNow")}</p><p className="mt-2 text-3xl font-semibold tracking-tight text-white">{course.is_free ? t("free") : `${course.price.toLocaleString()} ${course.currency}`}</p><div className="my-5 h-px bg-white/[0.06]"/><ul className="mb-5 space-y-3 text-[11px] text-slate-400"><li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-cyan-300" />{course.total_lessons} {t("lessons")}</li>{duration > 0 && <li className="flex items-center gap-2"><Clock3 size={14} className="text-cyan-300" />{duration}h {t("videoContent")}</li>}<li className="flex items-center gap-2"><Sparkles size={14} className="text-cyan-300" />{t("learnAtYourPace")}</li></ul><EnrollButton courseId={course.id} isFree={course.is_free} />
        </aside>
      </div>
    </main>
  );
}

function GraduationCapIcon() {
  return <div className="grid size-24 place-items-center rounded-3xl border border-cyan-100/10 bg-[#0c1725]/75 text-cyan-100/70"><BookOpen size={42} strokeWidth={1} /></div>;
}
