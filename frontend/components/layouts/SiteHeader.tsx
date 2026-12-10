"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useAuth } from "@/features/auth/AuthProvider";
import { routing } from "@/i18n/routing";
import { ArrowUpRight, Globe2, Menu, X } from "lucide-react";

const navKeys = ["home", "about", "skills", "projects", "blog", "courses", "contact"] as const;
const hrefs: Record<(typeof navKeys)[number], string> = {
  home: "/", about: "/about", skills: "/skills", projects: "/projects", blog: "/blog", courses: "/courses", contact: "/contact",
};

type PublicProfile = { name?: string | null; avatar_url?: string | null } | null;

export function SiteHeader({ profile }: { profile: PublicProfile }) {
  const t = useTranslations("nav");
  const tLocale = useTranslations("locale");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileName, setProfileName] = useState(profile?.name?.trim() || "Kaung Htet Hmue");
  const [profileAvatar, setProfileAvatar] = useState<string | null>(profile?.avatar_url ?? null);
  const otherLocale = routing.locales.find((l) => l !== locale) ?? "en";
  const isDashboardArea = pathname.startsWith("/admin") || pathname.startsWith("/learner");

  useEffect(() => {
    setProfileName(profile?.name?.trim() || user?.name || "Kaung Htet Hmue");
    setProfileAvatar(profile?.avatar_url ?? null);
  }, [profile?.name, profile?.avatar_url, user?.name]);

  useEffect(() => {
    function onProfileUpdated(event: Event) {
      const detail = (event as CustomEvent<PublicProfile>).detail;
      if (detail?.name?.trim()) setProfileName(detail.name.trim());
      setProfileAvatar(detail?.avatar_url ?? null);
    }
    window.addEventListener("portfolio-profile-updated", onProfileUpdated);
    return () => window.removeEventListener("portfolio-profile-updated", onProfileUpdated);
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    router.push("/");
  }

  if (isDashboardArea) return null;

  function navLinks(mobile = false) {
    return navKeys.map((key) => {
      const active = key === "home" ? pathname === "/" : pathname === hrefs[key] || pathname.startsWith(`${hrefs[key]}/`);
      return (
        <Link
          key={key}
          href={hrefs[key]}
          onClick={() => setMenuOpen(false)}
          aria-current={active ? "page" : undefined}
          className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors ${active ? "bg-[#202b3a] text-white shadow-sm ring-1 ring-white/[0.06]" : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"} ${mobile ? "block w-full px-3.5 py-3 text-sm" : ""}`}
        >
          {t(key)}
        </Link>
      );
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#090d16]/95 shadow-lg shadow-black/[0.08] backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-5 lg:px-8">
        <Link href="/" onClick={() => setMenuOpen(false)} className="group flex min-w-0 shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300">
          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-white/10 bg-[#172336] text-xs font-black tracking-tight text-cyan-100 shadow-sm shadow-black/20">
            {profileAvatar ? <img src={profileAvatar} alt="" className="size-full object-cover" /> : <span aria-hidden="true">K.</span>}
          </span>
          <span className="max-w-[150px] truncate text-sm font-semibold tracking-tight text-white sm:max-w-none">{profileName}<span className="text-cyan-300">.</span></span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 rounded-xl border border-white/[0.055] bg-white/[0.018] p-1 lg:flex">{navLinks()}</nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button onClick={() => router.replace(pathname, { locale: otherLocale })} aria-label={tLocale("switch")} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.09] px-2.5 text-[10px] font-semibold text-slate-300 transition hover:border-cyan-300/25 hover:text-cyan-100">
            <Globe2 size={13} /><span>{locale.toUpperCase()}</span>
          </button>
          {loading ? <span className="hidden h-9 w-20 animate-pulse rounded-lg bg-white/[0.05] sm:block" aria-hidden="true" /> : user ? (
            <>
              <Link href={user.role === "admin" ? "/admin" : "/learner"} className="hidden h-9 items-center rounded-lg px-2.5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/[0.05] hover:text-white lg:inline-flex">{t("dashboard")}</Link>
              <button onClick={handleLogout} className="hidden text-[11px] font-medium text-slate-500 transition hover:text-white lg:inline-flex">{t("logout")}</button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden h-9 items-center rounded-lg px-2.5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/[0.05] hover:text-white lg:inline-flex">{t("login")}</Link>
              <Link href="/register" className="hidden h-9 items-center gap-1 rounded-lg bg-cyan-300 px-3 text-[11px] font-bold text-slate-950 shadow-sm shadow-cyan-950/30 transition hover:bg-cyan-200 lg:inline-flex">{t("register")}<ArrowUpRight size={12} /></Link>
            </>
          )}
          <button type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-site-navigation" onClick={() => setMenuOpen((open) => !open)} className="grid size-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-cyan-300/30 hover:text-white lg:hidden">
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {menuOpen && <div id="mobile-site-navigation" className="border-t border-white/[0.06] bg-[#0a101b] px-4 pb-4 pt-3 lg:hidden">
        <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1">{navLinks(true)}</nav>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3">
          {loading ? <span className="col-span-2 h-10 animate-pulse rounded-lg bg-white/[0.05]" aria-hidden="true" /> : user ? <>
            <Link href={user.role === "admin" ? "/admin" : "/learner"} onClick={() => setMenuOpen(false)} className="inline-flex h-10 items-center justify-center rounded-lg border border-white/10 text-xs font-semibold text-slate-200">{t("dashboard")}</Link>
            <button onClick={handleLogout} className="h-10 rounded-lg border border-white/10 text-xs font-semibold text-slate-400">{t("logout")}</button>
          </> : <>
            <Link href="/login" onClick={() => setMenuOpen(false)} className="inline-flex h-10 items-center justify-center rounded-lg border border-white/10 text-xs font-semibold text-slate-200">{t("login")}</Link>
            <Link href="/register" onClick={() => setMenuOpen(false)} className="inline-flex h-10 items-center justify-center gap-1 rounded-lg bg-cyan-300 text-xs font-bold text-slate-950">{t("register")}<ArrowUpRight size={12} /></Link>
          </>}
        </div>
      </div>}
    </header>
  );
}
