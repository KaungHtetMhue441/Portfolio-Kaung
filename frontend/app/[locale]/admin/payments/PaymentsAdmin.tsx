"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { adminList } from "@/features/admin/api";
import { api, getApiError } from "@/lib/api";
import { Check, ChevronDown, CircleDollarSign, Clock3, LoaderCircle, Search, X } from "lucide-react";

type Payment = {
  id: number;
  status: string;
  method: string;
  amount: number;
  currency: string;
  created_at: string;
  order?: { id: number; order_number: string; user?: { name: string } };
  proofs?: { id: number; file_path?: string; original_name?: string }[];
};

export default function PaymentsAdmin() {
  const t = useTranslations("admin");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<number | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    adminList<Payment>("/payments", status ? { status } : undefined)
      .then(({ items }) => setPayments(items))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(load, [load]);

  const filteredPayments = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return payments;
    return payments.filter((payment) => `${payment.order?.order_number ?? ""} ${payment.order?.user?.name ?? ""} ${payment.method} ${payment.status}`.toLowerCase().includes(search));
  }, [payments, query]);

  async function approve(id: number) {
    setWorking(id); setError(null);
    try { await api.post(`/api/v1/admin/payments/${id}/approve`); load(); }
    catch (err) { setError(getApiError(err).message); }
    finally { setWorking(null); }
  }

  async function reject(id: number) {
    setWorking(id); setError(null);
    try { await api.post(`/api/v1/admin/payments/${id}/reject`, { reason }); setRejecting(null); setReason(""); load(); }
    catch (err) { setError(getApiError(err).message); }
    finally { setWorking(null); }
  }

  const filter = <span className="relative block w-full sm:w-44"><select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t("filterByStatus")} className="h-10 w-full appearance-none rounded-lg border border-white/10 bg-[#0d1421] pl-3.5 pr-9 text-xs font-medium text-slate-300 outline-none focus:border-cyan-300/40">{["", "pending", "approved", "rejected"].map((value) => <option key={value} value={value}>{value ? t(value) : t("allStatuses")}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3 text-slate-500" /></span>;

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:w-64"><Search size={15} className="absolute left-3 top-2.5 text-slate-500" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchPayments")} aria-label={t("searchPayments")} className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0d1421] pl-9 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /></label>
        {filter}
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg border border-red-400/15 bg-red-400/[0.06] px-4 py-3 text-xs text-red-300">{error}</p>}
      <div className="grid gap-3 xl:grid-cols-2">
        {filteredPayments.map((payment) => (
          <article key={payment.id} className="rounded-xl border border-white/[0.08] bg-[#0d1421] p-5 transition hover:border-white/[0.12]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-200"><CircleDollarSign size={17} /></span><div><p className="font-mono text-[11px] font-medium text-cyan-200">{payment.order?.order_number ?? `#${payment.id}`}</p><h3 className="mt-1 text-sm font-semibold text-white">{payment.amount.toLocaleString()} <span className="text-[10px] text-slate-400">{payment.currency}</span></h3><p className="mt-1 text-[11px] text-slate-500">{payment.order?.user?.name || t("customerUnknown")} <span className="mx-1 text-slate-700">·</span>{payment.method}</p></div></div>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${payment.status === "approved" ? "border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-200" : payment.status === "pending" ? "border-amber-300/15 bg-amber-300/[0.07] text-amber-200" : "border-red-300/15 bg-red-300/[0.06] text-red-200"}`}><span className="size-1.5 rounded-full bg-current" />{t(payment.status)}</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3"><span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"><Clock3 size={12} />{new Date(payment.created_at).toLocaleString()}</span><span className="text-[10px] text-slate-500">{t("proofsCount", { count: payment.proofs?.length ?? 0 })}</span></div>
            {payment.status === "pending" && <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4"><button onClick={() => approve(payment.id)} disabled={working === payment.id} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-300 px-3 text-[11px] font-bold text-emerald-950 transition hover:bg-emerald-200 disabled:opacity-50">{working === payment.id ? <LoaderCircle size={13} className="animate-spin" /> : <Check size={13} />}{t("approve")}</button><button onClick={() => { setRejecting(rejecting === payment.id ? null : payment.id); setReason(""); }} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-300/15 px-3 text-[11px] font-semibold text-red-200 transition hover:bg-red-300/[0.06]"><X size={13} />{t("reject")}</button></div>}
            {rejecting === payment.id && <div className="mt-3 rounded-lg border border-red-300/10 bg-red-300/[0.035] p-3"><label className="mb-2 block text-[11px] font-medium text-slate-400" htmlFor={`reject-reason-${payment.id}`}>{t("rejectionReason")}</label><div className="flex flex-col gap-2 sm:flex-row"><input id={`reject-reason-${payment.id}`} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("rejectionReasonPlaceholder")} className="h-9 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#080e19] px-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /><button onClick={() => reject(payment.id)} disabled={!reason.trim() || working === payment.id} className="h-9 rounded-lg bg-red-300 px-3 text-[11px] font-bold text-red-950 transition hover:bg-red-200 disabled:opacity-40">{working === payment.id ? "…" : t("confirm")}</button></div></div>}
          </article>
        ))}
        {!loading && filteredPayments.length === 0 && <div className="col-span-full rounded-xl border border-dashed border-white/[0.1] py-14 text-center"><CircleDollarSign className="mx-auto mb-3 text-slate-600" size={22} /><p className="text-xs text-slate-500">{query ? t("noSearchResults") : t("noData")}</p></div>}
      </div>
      {loading && <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500"><LoaderCircle size={14} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>}
    </div>
  );
}
