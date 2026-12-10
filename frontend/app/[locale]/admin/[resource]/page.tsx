export const instant = false;

import { setRequestLocale } from "next-intl/server";
import CrudPage from "@/components/admin/CrudPage";
import { adminResources } from "@/features/admin/resources";
import { notFound } from "next/navigation";

export default async function AdminResourcePage({
  params,
}: PageProps<"/[locale]/admin/[resource]">) {
  const { locale, resource } = await params;
  setRequestLocale(locale);

  const config = adminResources[resource];
  if (!config) notFound();

  return <CrudPage config={config} />;
}
