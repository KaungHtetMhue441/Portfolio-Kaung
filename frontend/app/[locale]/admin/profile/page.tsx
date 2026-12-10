import { setRequestLocale } from "next-intl/server";
import ProfileForm from "./ProfileForm";

export const instant = false;

export default async function AdminProfilePage({ params }: PageProps<"/[locale]/admin/profile">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ProfileForm />;
}
