"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useRouter } from "@/i18n/navigation";
import { useAuth } from "@/features/auth/AuthProvider";
import { getApiError } from "@/features/auth/api";
import { ArrowRight, Code2, GraduationCap, LockKeyhole, Sparkles } from "lucide-react";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const t = useTranslations("auth");
  const tNav = useTranslations("nav");
  const { login } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    try { const user = await login(values.email, values.password); router.push(user.role === "admin" ? "/admin" : "/learner"); }
    catch (err) { setServerError(getApiError(err).message); }
  }

  const inputClass = "h-11 w-full rounded-lg border border-white/10 bg-[#080e19] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/45 focus:ring-2 focus:ring-cyan-300/10";

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1421] shadow-2xl shadow-black/20 lg:grid-cols-[1fr_0.9fr]">
        <section className="p-6 sm:p-10 lg:p-12">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white"><span className="grid size-8 place-items-center rounded-lg bg-cyan-300 text-[10px] font-black text-slate-950">K.</span>Kaung</Link>
          <div className="mt-10"><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">{t("signInLabel")}</p><h1 className="text-3xl font-semibold tracking-tight text-white">{t("loginTitle")}</h1><p className="mt-2 text-sm text-slate-400">{t("loginSubtitle")}</p></div>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
            <div><label htmlFor="email" className="mb-1.5 block text-xs font-medium text-slate-300">{t("email")}</label><input id="email" type="email" autoComplete="email" placeholder="name@example.com" className={inputClass} {...register("email")} />{errors.email && <p className="mt-1.5 text-[11px] text-red-300">{errors.email.message}</p>}</div>
            <div><label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-300">{t("password")}</label><div className="relative"><input id="password" type="password" autoComplete="current-password" className={`${inputClass} pl-10`} {...register("password")} /><LockKeyhole size={15} className="absolute left-3.5 top-3 text-slate-600" /></div>{errors.password && <p className="mt-1.5 text-[11px] text-red-300">{errors.password.message}</p>}</div>
            {serverError && <p role="alert" className="rounded-lg border border-red-300/15 bg-red-300/[0.06] px-3 py-2 text-xs text-red-200">{serverError}</p>}
            <button type="submit" disabled={isSubmitting} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">{isSubmitting ? t("submitting") : tNav("login")}<ArrowRight size={14} /></button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">{t("noAccount")} <Link href="/register" className="font-semibold text-cyan-200 underline-offset-4 hover:underline">{tNav("register")}</Link></p>
        </section>
        <aside className="relative hidden min-h-[500px] overflow-hidden border-l border-white/[0.06] bg-[#0a111c] p-10 lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(34,211,238,0.12),transparent_45%)]" />
          <span className="relative inline-flex w-fit items-center gap-2 rounded-full border border-cyan-200/10 bg-cyan-200/[0.05] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-cyan-100"><Sparkles size={12} />{t("welcomeLabel")}</span>
          <div className="relative"><div className="mb-7 grid size-20 place-items-center rounded-3xl border border-cyan-200/10 bg-cyan-200/[0.05] text-cyan-100 shadow-[0_0_60px_rgba(34,211,238,0.08)]"><Code2 size={32} strokeWidth={1.2} /></div><h2 className="max-w-sm text-3xl font-semibold leading-tight tracking-tight text-white">{t("authPanelTitle")}</h2><p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">{t("authPanelDescription")}</p></div>
          <div className="relative flex items-center gap-3 border-t border-white/[0.06] pt-5"><span className="grid size-9 place-items-center rounded-lg bg-cyan-300/[0.07] text-cyan-200"><GraduationCap size={17} /></span><p className="text-[10px] text-slate-500">{t("learningPlatform")}</p></div>
        </aside>
      </div>
    </main>
  );
}
