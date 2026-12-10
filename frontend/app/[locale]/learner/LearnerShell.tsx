"use client";

import { useEffect, type ReactNode } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { BookOpen, CreditCard, LayoutDashboard, LogOut, ShoppingBag } from "lucide-react";

const ITEMS = [
  { href: "/learner", key: "dashboard", icon: LayoutDashboard },
  { href: "/learner/orders", key: "orders", icon: ShoppingBag },
  { href: "/learner/payments", key: "payments", icon: CreditCard },
] as const;

export default function LearnerShell({ children }: { children: ReactNode }) {
  const t = useTranslations("learner");
  const tNav = useTranslations("nav");
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (user.role !== "learner") router.replace("/admin");
  }, [loading, user, router]);

  if (loading || !user || user.role !== "learner") return <main className="flex min-h-screen items-center justify-center text-xs text-slate-500">{t("loadingWorkspace")}</main>;

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100">
      <header className="border-b border-white/[0.07] bg-[#0b111c]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10">
          <Link href="/learner" className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-cyan-300 text-[10px] font-black text-slate-950">K.</span><span><span className="block text-xs font-semibold text-white">{t("learningSpace")}</span><span className="mt-0.5 block text-[10px] text-slate-500">{user.name}</span></span></Link>
          <button onClick={async () => { await logout(); router.push("/"); }} className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-[10px] font-medium text-slate-400 transition hover:border-white/15 hover:text-white"><LogOut size={13} />{tNav("logout")}</button>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-8 lg:px-10">
        <nav aria-label={t("learningNavigation")} className="flex gap-1 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0b111c] p-1.5">
          {ITEMS.map((item) => { const Icon = item.icon; const active = item.href === "/learner" ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`); return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2.5 text-[11px] font-semibold transition ${active ? "bg-cyan-300/10 text-cyan-100" : "text-slate-500 hover:text-slate-200"}`}><Icon size={14} />{item.key === "dashboard" ? tNav("dashboard") : t(item.key)}</Link>; })}
          <Link href="/courses" className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2.5 text-[11px] font-semibold text-slate-500 transition hover:text-cyan-100"><BookOpen size={14} />{t("browseCourses")}</Link>
        </nav>
      </div>
      <div className="px-5 py-8 sm:px-8 sm:py-10 lg:px-10">{children}</div>
    </div>
  );
}
