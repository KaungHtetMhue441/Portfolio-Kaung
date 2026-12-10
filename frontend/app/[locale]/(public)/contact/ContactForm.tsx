"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { api, getApiError } from "@/lib/api";
import { Check, LoaderCircle, Send } from "lucide-react";

export default function ContactForm() {
  const t = useTranslations("contact");
  const locale = useLocale();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      await api.post("/api/v1/public/contact", {
        name: fd.get("name"),
        email: fd.get("email"),
        message: fd.get("message"),
        locale,
      });
      setSent(true);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) return <div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.06] p-5 text-emerald-100"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-300/10"><Check size={16} /></span><div><p className="text-sm font-semibold">{t("sentTitle")}</p><p className="mt-1 text-xs leading-5 text-emerald-100/70">{t("sent")}</p></div></div>;

  const cls = "w-full rounded-lg border border-white/10 bg-[#080e19] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("name")}</span><input name="name" required placeholder={t("namePlaceholder")} autoComplete="name" className={cls} /></label>
      <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("email")}</span><input name="email" type="email" required placeholder="name@example.com" autoComplete="email" className={cls} /></label>
      <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">{t("message")}</span><textarea name="message" required rows={6} placeholder={t("messagePlaceholder")} className={`${cls} resize-y`} /></label>
      {error && <p role="alert" className="rounded-lg border border-red-300/15 bg-red-300/[0.06] px-3 py-2 text-xs text-red-200">{error}</p>}
      <button type="submit" disabled={loading} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-300 px-5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">
        {loading ? <LoaderCircle size={14} className="animate-spin" /> : <Send size={14} />}{loading ? t("sending") : t("send")}
      </button>
    </form>
  );
}
