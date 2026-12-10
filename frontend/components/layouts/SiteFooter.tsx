import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";

const links = [
  ["about", "/about"],
  ["projects", "/projects"],
  ["blog", "/blog"],
  ["courses", "/courses"],
  ["contact", "/contact"],
] as const;

export default async function SiteFooter() {
  const t = await getTranslations("nav");
  const app = await getTranslations("common");
  const home = await getTranslations("home");

  return (
    <footer className="mt-auto border-t border-white/[0.07] bg-[#080c14]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <Link href="/" className="text-sm font-semibold tracking-tight text-white">{app("appName")}</Link>
          <p className="mt-1.5 max-w-sm text-[11px] leading-5 text-slate-500">{home("subtitle")}</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 gap-y-2">
          {links.map(([key, href]) => <Link key={key} href={href} className="text-[11px] font-medium text-slate-500 transition hover:text-cyan-200">{t(key)}</Link>)}
        </nav>
        <Link href="#top" className="inline-flex w-fit items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 transition hover:text-cyan-200">Top <ArrowUpRight size={12} /></Link>
      </div>
      <div className="border-t border-white/[0.04] px-5 py-3 text-center text-[10px] text-slate-600">© 2026 {app("appName")}</div>
    </footer>
  );
}
