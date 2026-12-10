import { setRequestLocale } from "next-intl/server";
import MessagesAdmin from "./MessagesAdmin";

export const instant = false;

export default async function AdminMessagesPage({ params }: PageProps<"/[locale]/admin/messages">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <MessagesAdmin />;
}
