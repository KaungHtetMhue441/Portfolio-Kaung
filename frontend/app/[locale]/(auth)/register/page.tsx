"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useRouter } from "@/i18n/navigation";
import { useAuth } from "@/features/auth/AuthProvider";
import { getApiError } from "@/features/auth/api";
import { ArrowRight, BookOpenText, Code2, Sparkles } from "lucide-react";

const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8), password_confirmation: z.string() }).refine((value) => value.password === value.password_confirmation, { message: "passwords.mismatch", path: ["password_confirmation"] });
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tNav = useTranslations("nav");
  const { register: registerUser } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    try { await registerUser(values); router.push("/learner"); }
    catch (err) { setServerError(getApiError(err).message); }
  }

  const fields = ["name", "email", "password", "password_confirmation"] as const;
  const inputClass = "h-10 w-full rounded-lg border border-white/10 bg-[#080e19] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/45 focus:ring-2 focus:ring-cyan-300/10";

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421] shadow-2xl shadow-black/20 lg:grid-cols-[0.9fr_1fr]">
        <aside className="relative hidden min-h-[560px] overflow-hidden border-r border-white/[0.06] bg-[#0a111c] p-10 lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_35%_20%,rgba(34,211,238,0.12),transparent_45%)]" />
          <span className="relative inline-flex w-fit items-center gap-2 rounded-full border border-cyan-200/10 bg-cyan-200/[0.05] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-cyan-100"><Sparkles size={12} />{t("welcomeLabel")}</span>
          <div className="relative"><div className="mb-7 grid size-20 place-items-center rounded-3xl border border-cyan-200/10 bg-cyan-200/[0.05] text-cyan-100 shadow-[0_0_60px_rgba(34,211,238,0.08)]"><BookOpenText size={31} strokeWidth={1.2} /></div><h2 className="max-w-sm text-3xl font-semibold leading-tight tracking-tight text-white">{t("authPanelTitle")}</h2><p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">{t("authPanelDescription")}</p></div>
          <div className="relative flex items-center gap-3 border-t border-white/[0.06] pt-5"><span className="grid size-9 place-items-center rounded-lg bg-cyan-300/[0.07] text-cyan-200"><Code2 size={16} /></span><p className="text-[10px] text-slate-500">{t("learningPlatform")}</p></div>
        </aside>
        <section className="p-6 sm:p-10 lg:p-12">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white"><span className="grid size-8 place-items-center rounded-lg bg-cyan-300 text-[10px] font-black text-slate-950">K.</span>Kaung</Link>
          <div className="mt-8"><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">{t("joinLabel")}</p><h1 className="text-3xl font-semibold tracking-tight text-white">{t("registerTitle")}</h1><p className="mt-2 text-sm text-slate-400">{t("registerSubtitle")}</p></div>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-3.5">
            {fields.map((field) => <div key={field}><label htmlFor={field} className="mb-1.5 block text-xs font-medium text-slate-300">{t(field === "password_confirmation" ? "confirmPassword" : field)}</label><input id={field} type={field.includes("password") ? "password" : field === "email" ? "email" : "text"} autoComplete={field === "password" || field === "password_confirmation" ? "new-password" : field} className={inputClass} {...register(field)} />{errors[field] && <p className="mt-1 text-[11px] text-red-300">{errors[field]?.message === "passwords.mismatch" ? t("passwordMismatch") : errors[field]?.message}</p>}</div>)}
            {serverError && <p role="alert" className="rounded-lg border border-red-300/15 bg-red-300/[0.06] px-3 py-2 text-xs text-red-200">{serverError}</p>}
            <button type="submit" disabled={isSubmitting} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">{isSubmitting ? t("submitting") : tNav("register")}<ArrowRight size={14} /></button>
          </form>
          <p className="mt-5 text-center text-xs text-slate-500">{t("hasAccount")} <Link href="/login" className="font-semibold text-cyan-200 underline-offset-4 hover:underline">{tNav("login")}</Link></p>
        </section>
      </div>
    </main>
  );
}
