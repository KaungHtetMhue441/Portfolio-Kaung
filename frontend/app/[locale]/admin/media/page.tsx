import { setRequestLocale } from "next-intl/server";
import MediaAdmin from "./MediaAdmin";

export const instant = false;

export default async function AdminMediaPage({ params }: PageProps<"/[locale]/admin/media">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <MediaAdmin />;
}
