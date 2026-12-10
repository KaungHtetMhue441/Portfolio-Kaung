import { setRequestLocale } from "next-intl/server";
import OrdersAdmin from "./OrdersAdmin";

export const instant = false;

export default async function AdminOrdersPage({ params }: PageProps<"/[locale]/admin/orders">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OrdersAdmin />;
}
