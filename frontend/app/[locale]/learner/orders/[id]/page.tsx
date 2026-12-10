export const instant = false;

import { setRequestLocale } from "next-intl/server";
import OrderDetail from "./OrderDetail";

export const instant = false;

export default async function OrderPage({
  params,
}: PageProps<"/[locale]/learner/orders/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <OrderDetail orderId={Number(id)} />;
}
