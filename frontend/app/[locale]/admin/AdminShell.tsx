"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname, Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { ADMIN_GROUPS } from "./navigation";
import {
  ArrowUpRight,
  ChevronRight,
  PanelLeft,
} from "lucide-react";
import {
  BookOpenText, BriefcaseBusiness, CreditCard, FileText, FolderKanban, Gauge,
  GraduationCap, Images, Mail, UserRound, UsersRound, Wrench,
} from "lucide-react";

const ICONS = {
  gauge: Gauge,
  user: UserRound,
  tools: Wrench,
  panel: PanelLeft,
  briefcase: BriefcaseBusiness,
  graduation: GraduationCap,
  users: UsersRound,
  projects: FolderKanban,
  file: FileText,
  book: BookOpenText,
  images: Images,
  payment: CreditCard,
  mail: Mail,
} as const;

export default function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations("admin");
  const tNav = useTranslations("nav");
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (user.role !== "admin") router.replace("/learner");
  }, [user, loading, router]);

  if (loading || !user || user.role !== "admin") {
    return <main className="mx-auto max-w-6xl px-6 py-16 text-sm text-slate-400">{t("loadingWorkspace")}</main>;
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col lg:flex-row">
        <aside className="border-b border-white/[0.07] bg-[#0c1321] lg:sticky lg:top-0 lg:h-screen lg:w-[258px] lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-5 lg:px-6 lg:py-6">
            <Link href="/admin" className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300">
              <span className="grid size-10 place-items-center rounded-xl bg-cyan-300 text-sm font-black tracking-tight text-slate-950">K.</span>
              <span>
                <span className="block truncate text-sm font-semibold tracking-wide text-white">{user.name}</span>
                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">{t("adminConsole")}</span>
              </span>
            </Link>
            <span className="hidden rounded-lg border border-white/10 p-2 text-slate-500 lg:inline-flex" aria-hidden="true"><PanelLeft size={15} /></span>
          </div>

          <nav aria-label={t("primaryNavigation")} className="flex gap-1 overflow-x-auto px-3 py-3 lg:block lg:space-y-6 lg:overflow-visible lg:px-4 lg:py-6">
            {ADMIN_GROUPS.map((group) => (
              <section key={group.key} className="contents lg:block">
                {group.key !== "workspace" && <h2 className="mb-2 hidden px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600 lg:block">{t(group.key)}</h2>}
                <div className="contents lg:block lg:space-y-1">
                  {group.items.map((item) => {
                    const Icon = ICONS[item.icon];
                    const active = item.href === "/admin" ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    const label = item.key === "dashboard" ? tNav("dashboard") : t(item.key);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`group flex min-h-10 items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${active ? "bg-cyan-300/[0.12] text-cyan-200" : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"}`}
                      >
                        <Icon size={16} strokeWidth={1.8} className={active ? "text-cyan-300" : "text-slate-500 group-hover:text-slate-300"} />
                        <span>{label}</span>
                        {active && <ChevronRight size={14} className="ml-auto hidden text-cyan-300 lg:block" />}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </nav>

          <div className="hidden border-t border-white/[0.07] p-4 lg:block">
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-cyan-300/20 bg-cyan-300/10 text-xs font-semibold text-cyan-200">{user.name.slice(0, 1).toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-slate-200">{user.name}</span>
                <span className="mt-0.5 block truncate text-[10px] text-slate-500">{user.email}</span>
              </span>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex h-[68px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8 lg:px-10">
            <div className="text-xs font-medium text-slate-500"><span className="text-slate-300">{t("adminConsole")}</span><span className="mx-2 text-slate-700">/</span>{t("title")}</div>
            <Link href="/" target="_blank" className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-300/30 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
              <span>{t("viewWebsite")}</span><ArrowUpRight size={14} />
            </Link>
          </header>
          <main className="px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
