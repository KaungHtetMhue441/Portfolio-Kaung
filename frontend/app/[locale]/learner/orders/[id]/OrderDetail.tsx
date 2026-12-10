"use client";

import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { learnerApi, type Order } from "@/features/learner/api";
import { getApiError } from "@/lib/api";
import { ArrowLeft, Check, CircleDollarSign, FileCheck2, LoaderCircle, UploadCloud } from "lucide-react";

export default function OrderDetail({ orderId }: { orderId: number }) {
  const t = useTranslations("learner");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [method, setMethod] = useState("bank_transfer");
  const [proof, setProof] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    learnerApi.order(orderId).then(setOrder).catch((err) => setError(getApiError(err).message));
  }, [user, authLoading, orderId, router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!proof) { setError(t("chooseProofError")); return; }
    setLoading(true); setError(null);
    const form = new FormData();
    form.append("method", method); form.append("amount", String(order?.total_amount ?? 0)); form.append("currency", order?.currency ?? "MMK"); form.append("proof", proof);
    try { await learnerApi.submitPayment(orderId, form); setSubmitted(true); }
    catch (err) { setError(getApiError(err).message); }
    finally { setLoading(false); }
  }

  if (authLoading || (!order && !error)) return <div className="flex min-h-56 items-center justify-center gap-2 text-xs text-slate-500"><LoaderCircle size={15} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>;
  if (!user) return null;
  if (error && !order) return <div role="alert" className="rounded-lg border border-red-300/15 bg-red-300/[0.06] p-4 text-xs text-red-200">{error}</div>;
  if (!order) return null;

  const inputClass = "h-11 w-full rounded-lg border border-white/10 bg-[#080e19] px-3.5 text-sm text-slate-100 outline-none transition focus:border-cyan-300/45";

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/learner/orders" className="mb-6 inline-flex items-center gap-2 text-[11px] font-medium text-slate-400 transition hover:text-cyan-100"><ArrowLeft size={13} />{t("orders")}</Link>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-300">{t("orderNumber")}</p><h1 className="font-mono text-2xl font-semibold tracking-tight text-white sm:text-3xl">{order.order_number}</h1></div><span className={`w-fit rounded-full border px-3 py-1.5 text-[10px] font-semibold capitalize ${order.status === "paid" ? "border-emerald-300/15 bg-emerald-300/[0.06] text-emerald-200" : order.status === "pending" ? "border-amber-300/15 bg-amber-300/[0.06] text-amber-200" : "border-white/10 text-slate-400"}`}>{t(order.status)}</span></div>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]"><div className="border-b border-white/[0.06] px-5 py-4"><h2 className="text-xs font-semibold text-slate-200">{t("orderItems")}</h2></div>{order.items?.length ? <div className="divide-y divide-white/[0.05]">{order.items.map((item) => <div key={item.id} className="flex justify-between gap-4 px-5 py-4 text-xs"><span className="text-slate-300">{item.title}</span><span className="shrink-0 tabular-nums text-slate-400">{item.price.toLocaleString()} {order.currency}</span></div>)}</div> : <div className="px-5 py-5 text-xs text-slate-500">{t("orderSummary")}</div>}<div className="flex items-center justify-between border-t border-white/[0.06] bg-white/[0.02] px-5 py-4"><span className="text-xs font-medium text-slate-400">{t("total")}</span><span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white"><CircleDollarSign size={15} className="text-cyan-300" />{order.total_amount.toLocaleString()} {order.currency}</span></div></section>

        {submitted ? <section role="status" className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.05] p-5"><span className="grid size-10 place-items-center rounded-full bg-emerald-300/10 text-emerald-200"><Check size={18} /></span><h2 className="mt-4 text-sm font-semibold text-white">{t("paymentProofSubmitted")}</h2><p className="mt-2 text-xs leading-5 text-slate-400">{t("paymentProofPending")}</p></section> : order.status === "pending" ? <form onSubmit={submit} className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-5"><div className="mb-5"><span className="grid size-9 place-items-center rounded-lg bg-cyan-300/[0.06] text-cyan-200"><FileCheck2 size={16} /></span><h2 className="mt-3 text-sm font-semibold text-white">{t("paymentProof")}</h2><p className="mt-1 text-[10px] leading-5 text-slate-500">{t("paymentProofHint")}</p></div><label className="mb-4 block"><span className="mb-1.5 block text-[11px] font-medium text-slate-400">{t("paymentMethod")}</span><select value={method} onChange={(event) => setMethod(event.target.value)} className={inputClass}><option value="bank_transfer">{t("bankTransfer")}</option><option value="wallet">{t("mobileWallet")}</option></select></label><label className="mb-4 block"><span className="mb-1.5 block text-[11px] font-medium text-slate-400">{t("proofFile")}</span><span className="flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/15 bg-[#080e19] px-3.5 py-3 transition hover:border-cyan-300/30"><UploadCloud size={16} className="shrink-0 text-cyan-300" /><span className="truncate text-[11px] text-slate-400">{proof?.name ?? t("chooseProof")}</span><input type="file" accept="image/*,application/pdf" onChange={(event) => setProof(event.target.files?.[0] ?? null)} className="sr-only" required /></span></label>{error && <p role="alert" className="mb-3 rounded-lg border border-red-300/15 bg-red-300/[0.06] px-3 py-2 text-[10px] text-red-200">{error}</p>}<button type="submit" disabled={loading || !proof} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50">{loading ? <LoaderCircle size={14} className="animate-spin" /> : <UploadCloud size={14} />}{loading ? t("submittingPayment") : t("submitPayment")}</button></form> : <div className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-5 text-xs leading-6 text-slate-400">{t("orderStatusMessage", { status: t(order.status) })}</div>}
      </div>
    </div>
  );
}
