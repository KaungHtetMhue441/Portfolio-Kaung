export const instant = false;

import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { publicApi } from "@/lib/public-api";
import { ArrowLeft, ArrowUpRight, CalendarDays } from "lucide-react";

interface PostDetail { id: number; title: string; content?: string; excerpt?: string; cover_url?: string | null; seo_title?: string | null; seo_description?: string | null; published_at?: string | null; category?: { name: string } | null; tags?: { name: string; slug: string }[] }

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const response = await publicApi.blogPost(locale, slug);
  const post = response?.data as PostDetail | undefined;
  return { title: post?.seo_title ?? post?.title, description: post?.seo_description ?? post?.excerpt };
}

export default async function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");
  const response = await publicApi.blogPost(locale, slug);
  if (!response) notFound();
  const post = response.data as PostDetail;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link href="/blog" className="mb-8 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-[11px] font-medium text-slate-400 transition hover:border-cyan-200/20 hover:text-cyan-100"><ArrowLeft size={13} />{t("backToBlog")}</Link>
      <article>
        <header className="mx-auto max-w-3xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] text-slate-500">{post.category && <span className="rounded-full border border-cyan-200/15 bg-cyan-200/[0.05] px-3 py-1 font-semibold text-cyan-200">{post.category.name}</span>}{post.published_at && <span className="inline-flex items-center gap-1.5"><CalendarDays size={12} />{new Date(post.published_at).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" })}</span>}</div>
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">{post.excerpt}</p>}
        </header>
        {post.cover_url && <div className="mx-auto mt-9 max-w-5xl overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.cover_url} alt={post.title} className="max-h-[560px] w-full object-cover" />
        </div>}
        {post.content && <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-white/[0.06] bg-[#0d1421]/55 px-5 py-7 sm:px-10 sm:py-10"><div className="prose prose-invert prose-sm max-w-none leading-7 text-slate-300 sm:prose-base" dangerouslySetInnerHTML={{ __html: post.content }} /></div>}
        {post.tags && post.tags.length > 0 && <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center gap-2"><span className="mr-1 text-[9px] font-bold uppercase tracking-widest text-slate-600">{t("topics")}</span>{post.tags.map((tag) => <Link key={tag.slug} href={`/blog?tag=${tag.slug}`} className="rounded-full border border-white/[0.08] px-3 py-1.5 text-[10px] text-slate-400 transition hover:border-cyan-200/20 hover:text-cyan-100">{tag.name}</Link>)}</div>}
      </article>
      <div className="mx-auto mt-12 max-w-3xl border-t border-white/[0.07] pt-6"><Link href="/blog" className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-200 transition hover:text-cyan-100">{t("backToBlog")}<ArrowUpRight size={13} /></Link></div>
    </main>
  );
}
