import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ADMIN_GROUPS } from "./navigation";
import { ArrowRight, ArrowUpRight, CirclePlus, ExternalLink } from "lucide-react";

export const instant = false;

const GROUP_ICONS = {
  workspace: "◈",
  portfolioGroup: "01",
  contentGroup: "02",
  learningGroup: "03",
  businessGroup: "04",
} as const;

export default async function AdminDashboard({ params }: PageProps<"/[locale]/admin">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const tNav = await getTranslations("nav");

  const sections = ADMIN_GROUPS.filter((group) => group.key !== "workspace");
  const quickLinks = [
    { href: "/admin/posts", key: "posts" },
    { href: "/admin/courses", key: "courses" },
    { href: "/admin/projects", key: "projects" },
  ] as const;

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">{t("adminConsole")}</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-[34px]">{t("overviewTitle")}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{t("overviewDescription")}</p>
        </div>
        <Link href="/" target="_blank" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-950/30 transition hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200">
          <ExternalLink size={14} />{t("viewWebsite")}
        </Link>
      </div>

      <section aria-label={t("quickActions")} className="relative mb-9 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#111e31] via-[#101b2c] to-[#102a36] p-5 sm:p-7">
        <div aria-hidden="true" className="absolute -right-8 -top-24 size-64 rounded-full border border-cyan-300/[0.08] sm:right-10 sm:size-80" />
        <div aria-hidden="true" className="absolute -right-2 -top-16 size-52 rounded-full border border-cyan-300/[0.08] sm:right-20 sm:size-64" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-md">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-200"><span className="size-1.5 rounded-full bg-emerald-300" />{t("workspaceReady")}</div>
            <h2 className="text-lg font-semibold tracking-tight text-white">{t("quickActions")}</h2>
            <p className="mt-1.5 text-xs leading-5 text-slate-400">{t("quickActionsDescription")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickLinks.map((item) => (
              <Link key={item.href} href={item.href} className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-[#0b1421]/70 px-3.5 text-xs font-medium text-slate-200 transition hover:border-cyan-300/30 hover:bg-[#0b1421] hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
                <CirclePlus size={14} className="text-cyan-300" />{t(item.key)}<ArrowUpRight size={12} className="text-slate-500" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">{t("manageWorkspace")}</h2>
          <p className="mt-1 text-xs text-slate-500">{t("manageWorkspaceDescription")}</p>
        </div>
        <span className="hidden rounded-md border border-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-slate-500 sm:inline-flex">{t("areasCount", { count: sections.length })}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {sections.map((group, index) => (
          <section key={group.key} className="group/card rounded-xl border border-white/[0.08] bg-[#0d1421] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-cyan-300/20 hover:bg-[#101a2a] sm:p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="grid size-9 place-items-center rounded-lg border border-cyan-300/10 bg-cyan-300/[0.06] text-[11px] font-bold tracking-wide text-cyan-200">{GROUP_ICONS[group.key]}</span>
              <span className="rounded-full bg-white/[0.04] px-2 py-1 text-[10px] font-medium tabular-nums text-slate-500">{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="text-sm font-semibold text-slate-100">{t(group.key)}</h3>
            <p className="mt-1.5 min-h-10 text-xs leading-5 text-slate-500">{t(`${group.key}Description`)}</p>
            <div className="my-4 h-px bg-white/[0.06]" />
            <div className="space-y-1">
              {group.items.slice(0, 3).map((item) => (
                <Link key={item.href} href={item.href} className="flex min-h-8 items-center justify-between gap-2 rounded-md px-2 text-xs text-slate-400 transition hover:bg-white/[0.04] hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-cyan-300">
                  <span>{item.key === "dashboard" ? tNav("dashboard") : t(item.key)}</span><ArrowRight size={13} className="text-slate-600 transition group-hover/card:translate-x-0.5" />
                </Link>
              ))}
            </div>
            {group.items.length > 3 && <p className="mt-3 px-2 text-[10px] font-medium text-slate-600">{t("moreTools", { count: group.items.length - 3 })}</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
