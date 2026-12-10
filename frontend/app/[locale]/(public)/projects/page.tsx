export const instant = false;

/* eslint-disable @next/next/no-img-element */

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicApi } from "@/lib/public-api";
import PublicPageHeading from "@/components/layouts/PublicPageHeading";
import { ArrowLeft, ArrowRight, ArrowUpRight, FolderOpen, Search } from "lucide-react";

interface Project { id: number; slug: string; title: string; summary?: string; cover_url?: string | null }

export default async function ProjectsPage({ params, searchParams }: PageProps<"/[locale]/projects">) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("projects");
  const res = await publicApi.projects(locale, { page: String(sp.page ?? 1), search: String(sp.search ?? "") });
  const projects = (res?.data ?? []) as Project[];
  const meta = res?.meta;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <PublicPageHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <form className="mb-8 flex w-full max-w-lg gap-2" action={`/${locale}/projects`}>
        <label className="relative min-w-0 flex-1"><Search size={15} className="absolute left-3.5 top-3 text-slate-500" /><input name="search" defaultValue={String(sp.search ?? "")} placeholder={t("search")} className="h-10 w-full rounded-lg border border-white/[0.09] bg-[#0d1421] pl-10 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /></label>
        <button className="h-10 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200">{t("searchBtn")}</button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project, index) => <Link key={project.id} href={`/projects/${project.slug}`} className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421] transition duration-200 hover:-translate-y-1 hover:border-cyan-200/20">
          <div className="relative aspect-[16/10] overflow-hidden bg-[radial-gradient(circle_at_70%_20%,rgba(34,211,238,0.12),transparent_34%),linear-gradient(145deg,#17253a,#0c121d)]">{project.cover_url ? <><img src={project.cover_url} alt={project.title} className="size-full object-cover transition duration-500 group-hover:scale-[1.035]" /></> : <div className="grid size-full place-items-center text-cyan-100/30"><FolderOpen size={38} strokeWidth={1} /></div>}<span className="absolute left-4 top-4 rounded-full border border-white/10 bg-[#080e18]/75 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-slate-300">{String(index + 1).padStart(2, "0")}</span><span className="absolute bottom-4 right-4 grid size-9 place-items-center rounded-full border border-white/15 bg-[#08101b]/65 text-white opacity-0 backdrop-blur transition group-hover:opacity-100"><ArrowUpRight size={15} /></span></div>
          <div className="p-5"><h2 className="text-sm font-semibold text-white transition group-hover:text-cyan-100">{project.title}</h2>{project.summary && <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500">{project.summary}</p>}<span className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold text-cyan-200">{t("viewProject")}<ArrowRight size={12} /></span></div>
        </Link>)}
      </div>
      {projects.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center"><FolderOpen className="mx-auto mb-3 text-slate-600" size={24} /><p className="text-sm text-slate-400">{t("empty")}</p></div>}

      {meta && meta.last_page > 1 && <nav aria-label={t("pagination")} className="mt-10 flex items-center justify-center gap-2 text-xs">
        {meta.current_page > 1 && <Link href={`/projects?page=${meta.current_page - 1}${sp.search ? `&search=${encodeURIComponent(String(sp.search))}` : ""}`} className="grid size-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-cyan-200/20"><ArrowLeft size={14} /></Link>}
        {Array.from({ length: meta.last_page }, (_, i) => i + 1).map((page) => <Link key={page} aria-current={page === meta.current_page ? "page" : undefined} href={`/projects?page=${page}${sp.search ? `&search=${encodeURIComponent(String(sp.search))}` : ""}`} className={`grid size-9 place-items-center rounded-lg text-xs font-semibold ${page === meta.current_page ? "bg-cyan-300 text-slate-950" : "border border-white/10 text-slate-400 hover:text-white"}`}>{page}</Link>)}
        {meta.current_page < meta.last_page && <Link href={`/projects?page=${meta.current_page + 1}${sp.search ? `&search=${encodeURIComponent(String(sp.search))}` : ""}`} className="grid size-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-cyan-200/20"><ArrowRight size={14} /></Link>}
      </nav>}
    </main>
  );
}
