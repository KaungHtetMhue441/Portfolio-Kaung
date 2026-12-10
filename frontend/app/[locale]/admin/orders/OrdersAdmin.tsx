"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { adminList } from "@/features/admin/api";
import { ChevronDown, LoaderCircle, Search } from "lucide-react";

type Order = {
  id: number;
  order_number: string;
  status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  user?: { name: string; email: string };
  items?: { title: string; price: number }[];
};

export default function OrdersAdmin() {
  const t = useTranslations("admin");
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminList<Order>("/orders", status ? { status } : undefined)
      .then(({ items }) => setOrders(items))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [status]);

  const filteredOrders = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return orders;
    return orders.filter((order) => `${order.order_number} ${order.user?.name ?? ""} ${order.user?.email ?? ""} ${order.status}`.toLowerCase().includes(search));
  }, [orders, query]);

  const filter = <span className="relative block w-full sm:w-44"><select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t("filterByStatus")} className="h-10 w-full appearance-none rounded-lg border border-white/10 bg-[#0d1421] pl-3.5 pr-9 text-xs font-medium text-slate-300 outline-none focus:border-cyan-300/40">{["", "pending", "paid", "cancelled"].map((value) => <option key={value} value={value}>{value ? t(value) : t("allStatuses")}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3 text-slate-500" /></span>;

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:w-64"><Search size={15} className="absolute left-3 top-2.5 text-slate-500" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchOrders")} aria-label={t("searchOrders")} className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0d1421] pl-9 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-300/40" /></label>
        {filter}
      </div>
      <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead><tr className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500"><th className="px-5 py-3.5">{t("order")}</th><th className="px-5 py-3.5">{t("customer")}</th><th className="px-5 py-3.5">{t("amount")}</th><th className="px-5 py-3.5">{t("status")}</th><th className="px-5 py-3.5">{t("date")}</th></tr></thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="transition hover:bg-white/[0.025]">
                  <td className="px-5 py-4"><span className="font-mono text-xs font-medium text-cyan-200">{order.order_number}</span><span className="mt-1 block text-[10px] text-slate-600">ID {order.id}</span></td>
                  <td className="px-5 py-4"><span className="font-medium text-slate-200">{order.user?.name ?? "—"}</span><span className="mt-1 block text-[10px] text-slate-500">{order.user?.email}</span></td>
                  <td className="px-5 py-4 font-medium tabular-nums text-slate-200">{order.total_amount.toLocaleString()} <span className="text-[10px] text-slate-500">{order.currency}</span></td>
                  <td className="px-5 py-4"><span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${order.status === "paid" ? "border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-200" : order.status === "pending" ? "border-amber-300/15 bg-amber-300/[0.07] text-amber-200" : "border-white/10 bg-white/[0.04] text-slate-400"}`}>{t(order.status)}</span></td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-400">{new Date(order.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {!loading && filteredOrders.length === 0 && <tr><td colSpan={5} className="px-5 py-14 text-center text-xs text-slate-500">{query ? t("noSearchResults") : t("noData")}</td></tr>}
            </tbody>
          </table>
        </div>
        {loading && <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500"><LoaderCircle size={14} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>}
      </section>
    </div>
  );
}
