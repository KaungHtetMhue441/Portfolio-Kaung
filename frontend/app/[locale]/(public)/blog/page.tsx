export const instant = false;

/* eslint-disable @next/next/no-img-element */

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicApi } from "@/lib/public-api";
import PublicPageHeading from "@/components/layouts/PublicPageHeading";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpenText, Search } from "lucide-react";

interface Post { id: number; slug: string; title: string; excerpt?: string; cover_url?: string | null; published_at?: string | null; category?: { name: string } | null }

export default async function BlogPage({ params, searchParams }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("blog");
  const [postsRes, catsRes] = await Promise.all([
    publicApi.blog(locale, { page: String(sp.page ?? 1), search: String(sp.search ?? ""), category: String(sp.category ?? ""), tag: String(sp.tag ?? "") }),
    publicApi.blogCategories(locale),
  ]);
  const posts = (postsRes?.data ?? []) as Post[];
  const categories = (catsRes?.data ?? []) as { id: number; slug: string; name: string }[];
  const meta = postsRes?.meta;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <PublicPageHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <div className="mb-8 flex flex-col gap-4 border-b border-white/[0.07] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label={t("categories")} className="flex gap-2 overflow-x-auto pb-1 text-xs">
          <Link href="/blog" aria-current={!sp.category ? "page" : undefined} className={`shrink-0 rounded-full border px-3.5 py-2 font-medium transition ${!sp.category ? "border-cyan-200/20 bg-cyan-200/10 text-cyan-100" : "border-white/[0.08] text-slate-400 hover:text-white"}`}>{t("all")}</Link>
          {categories.map((category) => <Link key={category.id} href={`/blog?category=${category.slug}`} aria-current={sp.category === category.slug ? "page" : undefined} className={`shrink-0 rounded-full border px-3.5 py-2 font-medium transition ${sp.category === category.slug ? "border-cyan-200/20 bg-cyan-200/10 text-cyan-100" : "border-white/[0.08] text-slate-400 hover:text-white"}`}>{category.name}</Link>)}
        </nav>
        <form action={`/${locale}/blog`} className="relative w-full lg:max-w-xs"><Search size={14} className="absolute left-3.5 top-3 text-slate-500" /><input name="search" defaultValue={String(sp.search ?? "")} placeholder={t("search")} className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0d1421] pl-10 pr-3 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" />{sp.category && <input type="hidden" name="category" value={String(sp.category)} />}</form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {posts.map((post, index) => <Link key={post.id} href={`/blog/${post.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421] transition hover:-translate-y-1 hover:border-cyan-200/20">
          <div className="relative aspect-[16/10] overflow-hidden bg-[radial-gradient(circle_at_70%_20%,rgba(34,211,238,0.11),transparent_34%),linear-gradient(145deg,#17253a,#0c121d)]">{post.cover_url ? <img src={post.cover_url} alt={post.title} className="size-full object-cover transition duration-500 group-hover:scale-[1.035]" /> : <div className="grid size-full place-items-center text-cyan-100/30"><BookOpenText size={38} strokeWidth={1} /></div>}<span className="absolute left-4 top-4 rounded-full border border-white/10 bg-[#080e18]/75 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-slate-300">{post.category?.name ?? t("article")}</span></div>
          <div className="flex flex-1 flex-col p-5"><div className="flex items-center justify-between text-[10px] text-slate-600"><span>{String(index + 1).padStart(2, "0")} / {String(posts.length).padStart(2, "0")}</span>{post.published_at && <time>{new Date(post.published_at).toLocaleDateString(locale)}</time>}</div><h2 className="mt-3 text-sm font-semibold leading-6 text-white transition group-hover:text-cyan-100">{post.title}</h2>{post.excerpt && <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500">{post.excerpt}</p>}<span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[10px] font-semibold text-cyan-200">{t("readArticle")}<ArrowUpRight size={12} /></span></div>
        </Link>)}
      </div>
      {posts.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center"><BookOpenText className="mx-auto mb-3 text-slate-600" size={24} /><p className="text-sm text-slate-400">{t("empty")}</p></div>}
      {meta && meta.last_page > 1 && <nav aria-label={t("pagination")} className="mt-10 flex items-center justify-center gap-2 text-xs">{meta.current_page > 1 && <Link href={`/blog?page=${meta.current_page - 1}`} className="grid size-9 place-items-center rounded-lg border border-white/10 text-slate-300"><ArrowLeft size={14} /></Link>}{Array.from({ length: meta.last_page }, (_, i) => i + 1).map((page) => <Link key={page} aria-current={page === meta.current_page ? "page" : undefined} href={`/blog?page=${page}`} className={`grid size-9 place-items-center rounded-lg text-xs font-semibold ${page === meta.current_page ? "bg-cyan-300 text-slate-950" : "border border-white/10 text-slate-400 hover:text-white"}`}>{page}</Link>)}{meta.current_page < meta.last_page && <Link href={`/blog?page=${meta.current_page + 1}`} className="grid size-9 place-items-center rounded-lg border border-white/10 text-slate-300"><ArrowRight size={14} /></Link>}</nav>}
    </main>
  );
}
