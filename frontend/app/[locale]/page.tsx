export const instant = false;

/* eslint-disable @next/next/no-img-element */
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicApi } from "@/lib/public-api";
import SiteFooter from "@/components/layouts/SiteFooter";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpenText, Code2, GraduationCap, MapPin, Sparkles } from "lucide-react";

interface Project { id: number; slug: string; title: string; summary?: string; cover_url?: string | null }
interface Post { id: number; slug: string; title: string; excerpt?: string; cover_url?: string | null; published_at?: string | null }
interface Course { id: number; slug: string; title: string; description?: string; thumbnail_url?: string | null; price: number; currency: string; is_free: boolean }
interface Profile { headline?: string; bio?: string; avatar_url?: string | null; location?: string }

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const [profileRes, projectsRes, postsRes, coursesRes] = await Promise.all([
    publicApi.profile(locale),
    publicApi.projects(locale, { featured: "1", per_page: "3" }),
    publicApi.blog(locale, { per_page: "3" }),
    publicApi.courses(locale, { featured: "1", per_page: "3" }),
  ]);
  const profile = (profileRes?.data ?? {}) as Profile;
  const projects = (projectsRes?.data ?? []) as Project[];
  const posts = (postsRes?.data ?? []) as Post[];
  const courses = (coursesRes?.data ?? []) as Course[];

  return (
    <>
    <main id="top" className="mx-auto max-w-7xl px-5 pb-20 pt-7 sm:px-8 sm:pt-10 lg:px-10">
      <section className="relative isolate overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0d1523]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_76%_16%,rgba(34,211,238,0.13),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.025),transparent_55%)]" />
        <div aria-hidden="true" className="absolute -right-28 -top-32 -z-10 size-[480px] rounded-full border border-cyan-100/[0.045]" />
        <div className="grid min-h-[500px] items-center gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200/10 bg-cyan-200/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-100"><Sparkles size={13} className="text-cyan-300" />{t("eyebrow")}</span>
            <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-[62px]">{profile.headline ?? t("title")}</h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">{profile.bio ?? t("subtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects" className="inline-flex h-11 items-center gap-2 rounded-lg bg-cyan-300 px-5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200">{t("exploreWork")}<ArrowUpRight size={14} /></Link>
              <Link href="/courses" className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] px-5 text-xs font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.05]">{t("browseCourses")}<ArrowRight size={14} /></Link>
            </div>
            {profile.location && <p className="mt-7 inline-flex items-center gap-1.5 text-[11px] text-slate-500"><MapPin size={13} className="text-cyan-300/70" />{profile.location}</p>}
          </div>

          <div className="relative mx-auto w-full max-w-[390px]">
            <div aria-hidden="true" className="absolute -inset-5 rounded-[34px] bg-cyan-300/[0.04] blur-2xl" />
            <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#080e18] p-3 shadow-2xl shadow-black/30">
              <div className="flex items-center justify-between px-3 py-2"><span className="text-[9px] font-bold uppercase tracking-[0.19em] text-slate-500">{t("introLabel")}</span><span className="flex gap-1"><i className="size-1.5 rounded-full bg-red-300/70" /><i className="size-1.5 rounded-full bg-amber-200/70" /><i className="size-1.5 rounded-full bg-emerald-300/70" /></span></div>
              <div className="relative grid aspect-[4/4.1] place-items-center overflow-hidden rounded-[19px] bg-[radial-gradient(circle_at_50%_35%,rgba(34,211,238,0.16),transparent_42%),linear-gradient(145deg,#142238,#0b111b_70%)]">
                <div aria-hidden="true" className="absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:34px_34px]" />
                {profile.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatar_url} alt={profile.headline ?? ""} className="absolute inset-0 size-full object-cover" />
                ) : (
                  <div className="relative grid size-44 place-items-center rounded-full border border-cyan-200/10 bg-[#0a1723]/70 shadow-[0_0_80px_rgba(34,211,238,0.08)] sm:size-52"><span className="text-7xl font-light tracking-[-0.1em] text-cyan-100/80">K<span className="text-cyan-300">.</span></span><span className="absolute -right-4 top-6 grid size-10 place-items-center rounded-xl border border-white/10 bg-[#101c2b] text-cyan-200"><Code2 size={17} /></span><span className="absolute -bottom-2 left-1 grid size-10 place-items-center rounded-xl border border-white/10 bg-[#101c2b] text-cyan-200"><BookOpenText size={17} /></span></div>
                )}
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#080e18]/85 px-3.5 py-3 backdrop-blur"><span className="text-[10px] font-medium text-slate-300">{profile.headline ?? t("title")}</span><GraduationCap size={15} className="text-cyan-300" /></div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-[#101a27] px-3.5 py-3 shadow-xl"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-300/10 text-emerald-200"><Code2 size={15} /></span><span className="line-clamp-2 text-[10px] font-medium leading-4 text-slate-300">{t("subtitle")}</span></div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.06] px-6 py-3 text-[9px] font-semibold uppercase tracking-[0.17em] text-slate-600 sm:px-10 lg:px-16"><span>{t("exploreWork")}</span><ArrowDown size={13} /></div>
      </section>

      {projects.length > 0 && <section className="mt-20 sm:mt-24">
        <div className="mb-7 flex items-end justify-between gap-4"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">01 / {t("workLabel")}</p><h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{t("featuredProjects")}</h2><p className="mt-2 text-sm text-slate-500">{t("featuredProjectsDescription")}</p></div><Link href="/projects" className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-cyan-200 transition hover:text-cyan-100">{t("viewAll")}<ArrowRight size={14} /></Link></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{projects.map((project, index) => <Link key={project.id} href={`/projects/${project.slug}`} className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421] transition hover:-translate-y-1 hover:border-cyan-200/20">
          <div className="relative aspect-[16/10] overflow-hidden bg-[radial-gradient(circle_at_70%_20%,rgba(34,211,238,0.12),transparent_34%),linear-gradient(145deg,#17253a,#0c121d)]">{project.cover_url ? <img src={project.cover_url} alt={project.title} className="size-full object-cover transition duration-500 group-hover:scale-[1.04]" /> : <div className="grid size-full place-items-center text-cyan-100/30"><Code2 size={40} strokeWidth={1} /></div>}<span className="absolute left-4 top-4 rounded-full border border-white/10 bg-[#08101b]/70 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-slate-300">{String(index + 1).padStart(2, "0")}</span><span className="absolute bottom-4 right-4 grid size-9 place-items-center rounded-full border border-white/15 bg-[#08101b]/65 text-white opacity-0 backdrop-blur transition group-hover:opacity-100"><ArrowUpRight size={15} /></span></div>
          <div className="p-5"><h3 className="text-sm font-semibold text-white">{project.title}</h3>{project.summary && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{project.summary}</p>}</div>
        </Link>)}</div>
      </section>}

      {(posts.length > 0 || courses.length > 0) && <div className="mt-20 grid gap-12 border-t border-white/[0.06] pt-12 lg:grid-cols-2 lg:gap-16">
        {posts.length > 0 && <section><div className="mb-6 flex items-end justify-between gap-3"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">02 / {t("ideasLabel")}</p><h2 className="text-2xl font-semibold tracking-tight text-white">{t("latestPosts")}</h2></div><Link href="/blog" aria-label={t("viewAll")} className="grid size-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-cyan-200/25 hover:text-cyan-100"><ArrowUpRight size={15} /></Link></div><div className="space-y-2">{posts.map((post) => <Link key={post.id} href={`/blog/${post.slug}`} className="group flex items-center gap-4 rounded-xl border border-transparent p-3 transition hover:border-white/[0.07] hover:bg-white/[0.025]">{post.cover_url ? <img src={post.cover_url} alt="" className="size-16 shrink-0 rounded-lg object-cover" /> : <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-[#121c2b] text-cyan-200/60"><BookOpenText size={19} /></span>}<span className="min-w-0"><span className="line-clamp-2 block text-xs font-semibold leading-5 text-slate-200 transition group-hover:text-cyan-100">{post.title}</span>{post.published_at && <time className="mt-1.5 block text-[10px] text-slate-600">{new Date(post.published_at).toLocaleDateString(locale === "my" ? "my-MM" : "en-US")}</time>}</span><ArrowUpRight size={14} className="ml-auto shrink-0 text-slate-600 transition group-hover:text-cyan-200" /></Link>)}</div></section>}
        {courses.length > 0 && <section><div className="mb-6 flex items-end justify-between gap-3"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">03 / {t("learningLabel")}</p><h2 className="text-2xl font-semibold tracking-tight text-white">{t("featuredCourses")}</h2></div><Link href="/courses" aria-label={t("viewAll")} className="grid size-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-cyan-200/25 hover:text-cyan-100"><ArrowUpRight size={15} /></Link></div><div className="grid gap-3 sm:grid-cols-2">{courses.map((course) => <Link key={course.id} href={`/courses/${course.slug}`} className="group overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421] transition hover:border-cyan-200/20">{course.thumbnail_url && <img src={course.thumbnail_url} alt={course.title} className="aspect-[16/9] w-full object-cover" />}<div className="p-4"><h3 className="line-clamp-2 text-xs font-semibold leading-5 text-slate-200 group-hover:text-cyan-100">{course.title}</h3><p className="mt-2 text-[10px] font-medium text-cyan-200">{course.is_free ? t("freeLabel") : `${course.price.toLocaleString()} ${course.currency}`}</p></div></Link>)}</div></section>}
      </div>}
    </main>
    <SiteFooter />
    </>
  );
}
