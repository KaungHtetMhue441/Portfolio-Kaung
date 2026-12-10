"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/features/auth/AuthProvider";
import { learnerApi } from "@/features/learner/api";
import { getApiError } from "@/lib/api";
import { ArrowRight, LoaderCircle } from "lucide-react";

export default function EnrollButton({
  courseId,
  isFree,
}: {
  courseId: number;
  isFree: boolean;
}) {
  const t = useTranslations("learner");
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-300 px-5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200"
      >
        {t("buyNow")}
      </Link>
    );
  }

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      if (isFree) {
        await learnerApi.enrollFree(courseId);
        router.push(`/learner/courses/${courseId}/learn`);
      } else {
        const res = await learnerApi.createOrder(courseId);
        const order = (res.data as { data?: { id?: number } }).data ?? res.data;
        const orderId = (order as { id?: number }).id;
        if (orderId) router.push(`/learner/orders/${orderId}`);
        else router.push("/learner/orders");
      }
    } catch (err) {
      setError(getApiError(err).message);
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={loading}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-300 px-5 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50"
      >
        {loading ? <LoaderCircle size={14} className="animate-spin" /> : <>{isFree ? t("enrollFree") : t("buyNow")}<ArrowRight size={14} /></>}
      </button>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
