import { setRequestLocale } from "next-intl/server";
import OrdersList from "./OrdersList";

export const instant = false;

export default async function OrdersPage({ params }: PageProps<"/[locale]/learner/orders">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OrdersList />;
}
