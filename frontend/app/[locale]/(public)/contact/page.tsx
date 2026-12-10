export const instant = false;

import { getTranslations, setRequestLocale } from "next-intl/server";
import ContactForm from "./ContactForm";
import { ArrowDownRight, Mail, MessageCircle, Send } from "lucide-react";

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:px-10">
      <section className="flex flex-col justify-center">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-300">{t("eyebrow")}</p>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">{t("subtitle")}</p>
        <div className="mt-9 space-y-3">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0d1421] p-4"><span className="grid size-10 place-items-center rounded-lg bg-cyan-300/[0.07] text-cyan-200"><Mail size={17} /></span><div><p className="text-xs font-semibold text-slate-200">{t("emailLabel")}</p><p className="mt-1 text-[10px] text-slate-500">{t("emailHint")}</p></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0d1421] p-4"><span className="grid size-10 place-items-center rounded-lg bg-cyan-300/[0.07] text-cyan-200"><MessageCircle size={17} /></span><div><p className="text-xs font-semibold text-slate-200">{t("messageLabel")}</p><p className="mt-1 text-[10px] text-slate-500">{t("messageHint")}</p></div></div>
        </div>
        <span className="mt-8 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">{t("letsTalk")}<ArrowDownRight size={13} className="text-cyan-300" /></span>
      </section>
      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1421] p-5 sm:p-8 lg:p-9">
        <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-200"><Send size={16} /></span><div><h2 className="text-sm font-semibold text-white">{t("formTitle")}</h2><p className="mt-1 text-[10px] text-slate-500">{t("formHint")}</p></div></div>
        <ContactForm />
      </section>
    </main>
  );
}
