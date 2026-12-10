"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { adminList } from "@/features/admin/api";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { LoaderCircle, Mail, Search } from "lucide-react";

type Message = {
  id: number;
  name: string;
  email: string;
  message: string;
  locale?: string;
  created_at: string;
  is_read?: boolean;
};

export default function MessagesAdmin() {
  const t = useTranslations("admin");
  const [messages, setMessages] = useState<Message[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminList<Message>("/messages").then(({ items }) => setMessages(items)).catch(() => setMessages([])).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return messages;
    return messages.filter((message) => `${message.name} ${message.email} ${message.message}`.toLowerCase().includes(search));
  }, [messages, query]);

  return (
    <div className="mx-auto max-w-[1180px]">
      <AdminPageHeader eyebrow={t("businessGroup")} title={t("contactMessages")} description={t("messagesDescription")} />
      <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]">
        <div className="flex justify-start border-b border-white/[0.07] px-4 py-3 sm:px-5"><label className="relative block w-full sm:w-64"><Search size={15} className="absolute left-3 top-2.5 text-slate-500" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchMessages")} aria-label={t("searchMessages")} className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#080e19] pl-9 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /></label></div>
        <div className="divide-y divide-white/[0.05]">
          {filtered.map((message) => (
            <article key={message.id} className="px-5 py-5 transition hover:bg-white/[0.02] sm:px-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex min-w-0 items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-200"><Mail size={15} /></span><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-slate-100">{message.name}</h3><a href={`mailto:${message.email}`} className="mt-1 block truncate text-xs text-cyan-200/80 transition hover:text-cyan-100">{message.email}</a></div></div>
                <time dateTime={message.created_at} className="whitespace-nowrap pl-12 text-[10px] text-slate-500 sm:pl-0">{new Date(message.created_at).toLocaleString()}</time>
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300 sm:ml-12">{message.message}</p>
              <div className="mt-3 flex items-center gap-2 sm:ml-12"><span className="rounded-md border border-white/[0.08] bg-white/[0.025] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-slate-500">{message.locale || "en"}</span>{message.is_read === false && <span className="rounded-md border border-cyan-300/10 bg-cyan-300/[0.05] px-2 py-1 text-[9px] font-semibold text-cyan-200">{t("unread")}</span>}</div>
            </article>
          ))}
          {!loading && filtered.length === 0 && <div className="px-5 py-14 text-center"><Mail className="mx-auto mb-3 text-slate-600" size={22} /><p className="text-xs text-slate-500">{query ? t("noSearchResults") : t("noData")}</p></div>}
          {loading && <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500"><LoaderCircle size={14} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>}
        </div>
      </section>
    </div>
  );
}
