export const instant = false;

import { getTranslations, setRequestLocale } from "next-intl/server";
import { publicApi } from "@/lib/public-api";
import PublicPageHeading from "@/components/layouts/PublicPageHeading";
import { Braces, Code2, Cpu, Sparkles, Wrench } from "lucide-react";

interface Skill { id: number; name?: string; level?: number; icon?: string; is_featured?: boolean }
interface Technology { id: number; name?: string; category?: string; icon?: string }

export default async function SkillsPage({ params }: PageProps<"/[locale]/skills">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("skills");
  const [skillsRes, techRes] = await Promise.all([publicApi.skills(locale), publicApi.technologies(locale)]);
  const skills = (skillsRes?.data ?? []) as Skill[];
  const technologies = (techRes?.data ?? []) as Technology[];

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <PublicPageHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />

      <section className="mb-14">
        <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-200"><Sparkles size={17} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">01 / {t("strengths")}</p><h2 className="mt-1 text-xl font-semibold text-white">{t("skills")}</h2></div></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill) => {
            const level = Math.max(0, Math.min(5, Number(skill.level ?? 0)));
            return <article key={skill.id} className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-4 transition hover:border-cyan-200/20"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-slate-100">{skill.name}</h3><span className="text-[10px] tabular-nums text-slate-500">{level}/5</span></div><div className="mt-4 h-1 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300" style={{ width: `${level * 20}%` }} /></div></article>;
          })}
          {skills.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-xs text-slate-500">{t("empty")}</p>}
        </div>
      </section>

      <section className="border-t border-white/[0.06] pt-10">
        <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-200"><Code2 size={17} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">02 / {t("toolkit")}</p><h2 className="mt-1 text-xl font-semibold text-white">{t("technologies")}</h2></div></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {technologies.map((technology) => <article key={technology.id} className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0d1421] p-4 transition hover:border-cyan-200/20"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/[0.035] text-cyan-200/80">{technology.icon ? <Wrench size={15} /> : <Braces size={15} />}</span><div className="min-w-0"><h3 className="truncate text-xs font-semibold text-slate-200">{technology.name}</h3>{technology.category && <p className="mt-1 truncate text-[10px] text-slate-500">{technology.category}</p>}</div><Cpu size={14} className="ml-auto shrink-0 text-slate-700" /></article>)}
          {technologies.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-xs text-slate-500">{t("empty")}</p>}
        </div>
      </section>
    </main>
  );
}
