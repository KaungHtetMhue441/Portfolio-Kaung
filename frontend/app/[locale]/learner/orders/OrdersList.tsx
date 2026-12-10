"use client";

import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { learnerApi, type Order } from "@/features/learner/api";
import { ArrowRight, LoaderCircle, ShoppingBag } from "lucide-react";

export default function OrdersList() {
  const t = useTranslations("learner");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    learnerApi.orders().then(setOrders).catch(() => setOrders([])).finally(() => setLoading(false));
  }, [user, authLoading, router]);

  if (authLoading || !user || loading) return <div className="flex min-h-56 items-center justify-center gap-2 text-xs text-slate-500"><LoaderCircle size={15} className="animate-spin text-cyan-300" />{t("loadingWorkspace")}</div>;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7"><p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-300">{t("account")}</p><h1 className="text-3xl font-semibold tracking-tight text-white">{t("orders")}</h1><p className="mt-2 text-sm text-slate-400">{t("ordersDescription")}</p></div>
      {orders.length === 0 ? <div className="rounded-xl border border-dashed border-white/10 py-14 text-center"><span className="mx-auto grid size-11 place-items-center rounded-xl bg-white/[0.04] text-slate-500"><ShoppingBag size={19} /></span><p className="mt-4 text-sm text-slate-400">{t("noOrders")}</p><Link href="/courses" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-cyan-200">{t("browseCourses")}<ArrowRight size={13} /></Link></div> : <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d1421]"><div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs"><thead><tr className="border-b border-white/[0.06] text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500"><th className="px-5 py-3.5">{t("orderNumber")}</th><th className="px-5 py-3.5">{t("amount")}</th><th className="px-5 py-3.5">{t("status")}</th><th className="px-5 py-3.5">{t("date")}</th><th className="px-5 py-3.5" /></tr></thead><tbody className="divide-y divide-white/[0.05]">{orders.map((order) => <tr key={order.id} className="transition hover:bg-white/[0.02]"><td className="px-5 py-4 font-mono text-[11px] font-medium text-cyan-200">{order.order_number}</td><td className="px-5 py-4 font-medium tabular-nums text-slate-200">{order.total_amount.toLocaleString()} <span className="text-[10px] text-slate-500">{order.currency}</span></td><td className="px-5 py-4"><span className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold capitalize ${order.status === "paid" ? "border-emerald-300/15 bg-emerald-300/[0.06] text-emerald-200" : order.status === "pending" ? "border-amber-300/15 bg-amber-300/[0.06] text-amber-200" : "border-white/10 text-slate-400"}`}>{t(order.status)}</span></td><td className="px-5 py-4 text-slate-500">{new Date(order.created_at).toLocaleDateString()}</td><td className="px-5 py-4 text-right">{order.status === "pending" && <Link href={`/learner/orders/${order.id}`} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-cyan-200 hover:text-cyan-100">{t("completePayment")}<ArrowRight size={12} /></Link>}</td></tr>)}</tbody></table></div></section>}
    </div>
  );
}
