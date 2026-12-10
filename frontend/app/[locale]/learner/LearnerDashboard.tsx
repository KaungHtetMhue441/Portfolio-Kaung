"use client";

import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { learnerApi, type DashboardStats, type Enrollment } from "@/features/learner/api";
import { ArrowRight, BookOpen, CheckCircle2, Clock3, GraduationCap, LoaderCircle, Sparkles } from "lucide-react";

export default function LearnerDashboard() {
  const t = useTranslations("learner");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    Promise.all([learnerApi.dashboard(), learnerApi.enrollments()])
      .then(([dashboard, courses]) => { setStats(dashboard); setEnrollments(courses); })
      .catch(() => setError(t("dashboardLoadError")))
      .finally(() => setLoading(false));
  }, [user, authLoading, router, t]);

  if (authLoading || loading && !error) return <div className="flex min-h-64 items-center justify-center gap-2 text-xs text-slate-500"><LoaderCircle size={16} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>;
  if (!user) return null;

  const statCards = stats ? [
    { key: "enrolledCourses", value: stats.enrolled_courses, icon: GraduationCap, color: "text-cyan-200" },
    { key: "completedLessons", value: stats.completed_lessons, icon: CheckCircle2, color: "text-emerald-200" },
    { key: "pendingPayments", value: stats.pending_payments, icon: Clock3, color: "text-amber-200" },
  ] as const : [];

  return (
    <div className="mx-auto max-w-6xl">
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1523] p-6 sm:p-8 lg:p-10"><div aria-hidden="true" className="absolute -right-20 -top-28 size-80 rounded-full bg-cyan-300/[0.05] blur-3xl" /><div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.19em] text-cyan-300">{t("learningSpace")}</p><h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{t("dashboardWelcome", { name: user.name })}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{t("dashboardDescription")}</p></div><Link href="/courses" className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200">{t("browseCourses")}<ArrowRight size={14} /></Link></div></section>

      {error && <p role="alert" className="mt-4 rounded-lg border border-red-300/15 bg-red-300/[0.06] px-4 py-3 text-xs text-red-200">{error}</p>}
      {statCards.length > 0 && <div className="mt-5 grid gap-3 sm:grid-cols-3">{statCards.map((stat) => { const Icon = stat.icon; return <article key={stat.key} className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0d1421] p-4"><div><p className="text-[10px] font-medium text-slate-500">{t(stat.key)}</p><p className="mt-1 text-2xl font-semibold tabular-nums text-white">{stat.value}</p></div><span className={`grid size-10 place-items-center rounded-xl bg-white/[0.04] ${stat.color}`}><Icon size={18} /></span></article>; })}</div>}

      <section className="mt-10"><div className="mb-5 flex items-end justify-between gap-3"><div><p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">{t("activeLearning")}</p><h2 className="text-xl font-semibold text-white">{t("myCourses")}</h2></div><span className="text-[10px] text-slate-500">{t("coursesOverview", { count: enrollments.length })}</span></div>
        {enrollments.length === 0 ? <div className="rounded-xl border border-dashed border-white/10 px-5 py-12 text-center"><span className="mx-auto grid size-11 place-items-center rounded-xl bg-cyan-300/[0.06] text-cyan-200"><BookOpen size={19} /></span><p className="mt-4 text-sm font-medium text-slate-300">{t("noCourses")}</p><Link href="/courses" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-cyan-200 hover:text-cyan-100">{t("browseCourses")}<ArrowRight size={13} /></Link></div> : <div className="grid gap-4 sm:grid-cols-2">{enrollments.map((enrollment) => <article key={enrollment.id} className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421] transition hover:border-cyan-200/20"><div className="flex gap-4 p-4">{enrollment.course.thumbnail_url ? <img src={enrollment.course.thumbnail_url} alt="" className="size-20 shrink-0 rounded-lg object-cover" /> : <span className="grid size-20 shrink-0 place-items-center rounded-lg bg-[radial-gradient(circle_at_50%_35%,rgba(34,211,238,0.12),transparent_50%),#111b2a] text-cyan-100/60"><GraduationCap size={24} /></span>}<div className="min-w-0 flex-1"><h3 className="line-clamp-2 text-xs font-semibold leading-5 text-slate-200">{enrollment.course.title}</h3><p className="mt-2 text-[10px] text-slate-500">{enrollment.progress_percent}% {t("progress")}</p><div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-300" style={{ width: `${Math.max(0, Math.min(100, enrollment.progress_percent))}%` }} /></div></div></div><div className="border-t border-white/[0.06] px-4 py-3"><Link href={`/learner/courses/${enrollment.course_id}/learn`} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-cyan-200 transition hover:text-cyan-100">{t("continueLearning")}<ArrowRight size={12} /></Link></div></article>)}</div>}
      </section>
      <div className="mt-8 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"><span className="grid size-9 place-items-center rounded-lg bg-cyan-300/[0.06] text-cyan-200"><Sparkles size={15} /></span><p className="text-[11px] leading-5 text-slate-500">{t("dashboardTip")}</p></div>
    </div>
  );
}
