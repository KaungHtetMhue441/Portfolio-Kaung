import { setRequestLocale } from "next-intl/server";
import PaymentsList from "./PaymentsList";

export const instant = false;

export default async function PaymentsPage({ params }: PageProps<"/[locale]/learner/payments">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PaymentsList />;
}
