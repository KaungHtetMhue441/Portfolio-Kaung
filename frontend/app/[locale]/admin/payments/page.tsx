import { setRequestLocale } from "next-intl/server";
import PaymentsAdmin from "./PaymentsAdmin";

export const instant = false;

export default async function AdminPaymentsPage({ params }: PageProps<"/[locale]/admin/payments">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PaymentsAdmin />;
}
