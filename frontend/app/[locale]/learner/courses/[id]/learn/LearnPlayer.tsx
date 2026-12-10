"use client";

import { useCallback, useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { learnerApi, type LearnData } from "@/features/learner/api";
import { getApiError } from "@/lib/api";
import { ArrowLeft, Check, ChevronRight, Download, LockKeyhole, Play } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function LearnPlayer({ courseId }: { courseId: number }) {
  const t = useTranslations("learner");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<LearnData | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    learnerApi.learn(courseId).then((result) => { setData(result); const first = result.sections.flatMap((section) => section.lessons).find((lesson) => lesson.has_access); if (first) setActiveLessonId(first.id); }).catch((err) => setError(getApiError(err).message));
  }, [user, authLoading, courseId, router]);

  const toggleProgress = useCallback(async (lessonId: number, completed: boolean) => {
    try {
      await learnerApi.setProgress(lessonId, completed);
      setData((previous) => previous ? { ...previous, sections: previous.sections.map((section) => ({ ...section, lessons: section.lessons.map((lesson) => lesson.id === lessonId ? { ...lesson, is_completed: completed } : lesson) })) } : previous);
    } catch { /* Keep the current progress when the request fails. */ }
  }, []);

  if (authLoading || (!data && !error)) return <div className="flex min-h-56 items-center justify-center text-xs text-slate-500">{t("loadingWorkspace")}</div>;
  if (!user) return null;
  if (error) return <div role="alert" className="rounded-lg border border-red-300/15 bg-red-300/[0.06] p-4 text-xs text-red-200">{error}</div>;
  if (!data) return null;

  const active = data.sections.flatMap((section) => section.lessons).find((lesson) => lesson.id === activeLessonId);

  return (
    <div className="mx-auto max-w-7xl">
      <Link href="/learner" className="mb-5 inline-flex items-center gap-2 text-[10px] font-medium text-slate-500 hover:text-cyan-100"><ArrowLeft size={12} />{t("dashboard")}</Link>
      <div className="mb-5"><p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-300">{t("learningSpace")}</p><h1 className="text-2xl font-semibold tracking-tight text-white">{data.course.title}</h1></div>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <section className="min-w-0">
          {active ? <>
            <h2 className="mb-4 text-base font-semibold text-white">{active.title}</h2>
            {active.video_url ? <div className="aspect-video overflow-hidden rounded-xl border border-white/[0.08] bg-black shadow-xl shadow-black/20"><iframe src={active.video_url} title={active.title} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div> : <p className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-6 text-xs text-slate-500">{t("locked")}</p>}
            {active.has_access && <button onClick={() => toggleProgress(active.id, !active.is_completed)} className={`mt-4 inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition ${active.is_completed ? "border border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-200" : "bg-cyan-300 text-slate-950 hover:bg-cyan-200"}`}><Check size={14} />{active.is_completed ? t("completed") : t("markComplete")}</button>}
            {active.resources && active.resources.length > 0 && <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#0d1421] p-5"><h3 className="text-xs font-semibold text-white">{t("resources")}</h3><ul className="mt-3 space-y-2">{active.resources.map((resource) => <li key={resource.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.05] px-3 py-2.5"><a href={`${API}/api/v1/learner/resources/${resource.id}/download`} className="truncate text-xs text-slate-300 transition hover:text-cyan-100">{resource.title}</a><Download size={13} className="shrink-0 text-slate-500" /></li>)}</ul></div>}
          </> : <p className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-6 text-xs text-slate-500">{t("locked")}</p>}
        </section>
        <aside className="space-y-3 lg:sticky lg:top-4">
          {data.sections.map((section, index) => <section key={section.id} className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]"><h3 className="border-b border-white/[0.06] px-4 py-3 text-xs font-semibold text-slate-200"><span className="mr-2 text-[9px] font-bold text-cyan-300">{String(index + 1).padStart(2, "0")}</span>{section.title}</h3><ul className="space-y-1 p-2">{section.lessons.map((lesson) => <li key={lesson.id}><button onClick={() => lesson.has_access && setActiveLessonId(lesson.id)} disabled={!lesson.has_access} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition ${lesson.id === activeLessonId ? "bg-cyan-300/[0.08] text-cyan-100" : "text-slate-400"} ${lesson.has_access ? "hover:bg-white/[0.04]" : "cursor-not-allowed text-slate-600"}`}><span className="grid size-5 shrink-0 place-items-center">{lesson.is_completed ? <Check size={12} className="text-emerald-300" /> : lesson.has_access ? <Play size={11} /> : <LockKeyhole size={11} />}</span><span className="min-w-0 flex-1 truncate text-[10px]">{lesson.title}</span>{lesson.duration_minutes > 0 && <span className="shrink-0 text-[9px] text-slate-600">{lesson.duration_minutes}m</span>}{lesson.id === activeLessonId && <ChevronRight size={12} className="shrink-0 text-cyan-200" />}</button></li>)}</ul></section>)}
        </aside>
      </div>
    </div>
  );
}
