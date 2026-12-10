export const instant = false;

import { getTranslations, setRequestLocale } from "next-intl/server";
import { publicApi } from "@/lib/public-api";
import PublicPageHeading from "@/components/layouts/PublicPageHeading";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, GraduationCap, MapPin } from "lucide-react";

interface Profile { headline?: string; bio?: string; avatar_url?: string | null; location?: string; website_url?: string | null }
interface Experience { id: number; title?: string; company?: string; start_date?: string; end_date?: string; is_current?: boolean; description?: string; location?: string }
interface Education { id: number; degree?: string; institution?: string; start_year?: number; end_year?: number; description?: string }

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const [profileRes, expRes, eduRes] = await Promise.all([publicApi.profile(locale), publicApi.experiences(locale), publicApi.educations(locale)]);
  const profile = (profileRes?.data ?? {}) as Profile;
  const experiences = (expRes?.data ?? []) as Experience[];
  const educations = (eduRes?.data ?? []) as Education[];

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <PublicPageHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="grid gap-7 rounded-2xl border border-white/[0.08] bg-[#0d1421] p-5 sm:grid-cols-[180px_1fr] sm:gap-8 sm:p-8 lg:p-10">
        <div className="relative mx-auto aspect-square w-full max-w-[180px] overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_35%,rgba(34,211,238,0.15),transparent_45%),linear-gradient(145deg,#19283b,#0b111a)] sm:mx-0">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt={profile.headline ?? ""} className="size-full object-cover" />
          ) : <div className="grid size-full place-items-center text-6xl font-light tracking-[-0.1em] text-cyan-100/75">K<span className="text-cyan-300">.</span></div>}
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">{t("profileLabel")}</p>
          {profile.headline && <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">{profile.headline}</h2>}
          {profile.bio && <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-slate-400">{profile.bio}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            {profile.location && <span className="inline-flex items-center gap-1.5"><MapPin size={13} className="text-cyan-300/70" />{profile.location}</span>}
            {profile.website_url && <a href={profile.website_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-cyan-200 transition hover:text-cyan-100">{t("website")}<ArrowUpRight size={13} /></a>}
          </div>
        </div>
      </section>

      <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <section>
          <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-200"><BriefcaseBusiness size={17} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">{t("experienceLabel")}</p><h2 className="mt-1 text-xl font-semibold text-white">{t("experience")}</h2></div></div>
          <div className="space-y-3">
            {experiences.map((experience) => <article key={experience.id} className="rounded-xl border border-white/[0.07] bg-[#0b111b] p-5 transition hover:border-white/[0.12]">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start"><div><h3 className="text-sm font-semibold text-slate-100">{experience.title}</h3><p className="mt-1 text-xs text-cyan-200/80">{experience.company}</p></div>{experience.start_date && <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"><CalendarDays size={12} />{experience.start_date} â€” {experience.is_current ? t("present") : experience.end_date}</span>}</div>
              {experience.description && <p className="mt-3 text-xs leading-6 text-slate-500">{experience.description}</p>}
            </article>)}
            {experiences.length === 0 && <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-xs text-slate-500">{t("empty")}</p>}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-200"><GraduationCap size={18} /></span><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">{t("educationLabel")}</p><h2 className="mt-1 text-xl font-semibold text-white">{t("education")}</h2></div></div>
          <div className="space-y-3">
            {educations.map((education) => <article key={education.id} className="rounded-xl border border-white/[0.07] bg-[#0b111b] p-5 transition hover:border-white/[0.12]">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start"><div><h3 className="text-sm font-semibold text-slate-100">{education.degree}</h3><p className="mt-1 text-xs text-cyan-200/80">{education.institution}</p></div>{education.start_year && <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"><CalendarDays size={12} />{education.start_year} â€” {education.end_year}</span>}</div>
              {education.description && <p className="mt-3 text-xs leading-6 text-slate-500">{education.description}</p>}
            </article>)}
            {educations.length === 0 && <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-xs text-slate-500">{t("empty")}</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
