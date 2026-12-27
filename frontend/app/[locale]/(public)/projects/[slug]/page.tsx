export const instant = false;

/* eslint-disable @next/next/no-img-element */

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { publicApi } from "@/lib/public-api";
import { ArrowLeft, ArrowUpRight, Code2, ExternalLink, GitBranch } from "lucide-react";

interface ProjectDetail { id: number; title: string; summary?: string; description?: string; cover_url?: string | null; live_url?: string | null; repo_url?: string | null; technologies?: { name: string }[]; skills?: { name: string }[]; media?: { url: string; type?: string }[] }

export default async function ProjectDetailPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("projects");
  const response = await publicApi.project(locale, slug);
  if (!response) notFound();
  const project = response.data as ProjectDetail;

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <Link href="/projects" className="mb-7 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-[11px] font-medium text-slate-400 transition hover:border-cyan-200/20 hover:text-cyan-100"><ArrowLeft size={13} />{t("backToProjects")}</Link>
      <article>
        <div className="relative mb-8 aspect-[16/8] overflow-hidden rounded-2xl border border-white/[0.08] bg-[radial-gradient(circle_at_70%_20%,rgba(34,211,238,0.13),transparent_34%),linear-gradient(145deg,#17253a,#0c121d)]">{project.cover_url ? <img src={project.cover_url} alt={project.title} className="size-full object-cover" /> : <div className="grid size-full place-items-center text-cyan-100/35"><Code2 size={52} strokeWidth={1} /></div>}</div>
        <div className="grid gap-9 lg:grid-cols-[1fr_260px]">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">{t("eyebrow")}</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{project.title}</h1>{project.summary && <p className="mt-4 max-w-3xl text-base leading-7 text-slate-400">{project.summary}</p>}
            {project.description && <div className="prose prose-invert prose-sm mt-8 max-w-none rounded-2xl border border-white/[0.06] bg-[#0d1421]/55 p-5 leading-7 text-slate-300 sm:prose-base sm:p-8" dangerouslySetInnerHTML={{ __html: project.description }} />}
          </div>
          <aside className="space-y-5 lg:pt-1">{(project.technologies?.length || project.skills?.length) ? <section className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-5"><h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">{t("builtWith")}</h2><div className="flex flex-wrap gap-2">{[...(project.technologies ?? []), ...(project.skills ?? [])].map((item, index) => <span key={`${item.name}-${index}`} className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-[10px] font-medium text-slate-300">{item.name}</span>)}</div></section> : null}
            <section className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-5"><h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">{t("projectLinks")}</h2><div className="space-y-2">{project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer" className="flex h-10 items-center justify-between rounded-lg bg-cyan-300 px-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-200"><span className="inline-flex items-center gap-2"><ExternalLink size={13} />{t("viewProject")}</span><ArrowUpRight size={13} /></a>}{project.repo_url && <a href={project.repo_url} target="_blank" rel="noreferrer" className="flex h-10 items-center justify-between rounded-lg border border-white/10 px-3 text-xs font-semibold text-slate-200 transition hover:border-white/20"><span className="inline-flex items-center gap-2"><GitBranch size={13} />{t("sourceCode")}</span><ArrowUpRight size={13} /></a>}{!project.live_url && !project.repo_url && <p className="text-xs text-slate-500">{t("noLinks")}</p>}</div></section>
          </aside>
        </div>
      </article>
    </main>
  );
}
