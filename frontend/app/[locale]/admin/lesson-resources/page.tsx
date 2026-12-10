import { setRequestLocale } from "next-intl/server";
import LessonResourcesAdmin from "./LessonResourcesAdmin";

export const instant = false;

export default async function AdminLessonResourcesPage({ params }: PageProps<"/[locale]/admin/lesson-resources">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LessonResourcesAdmin />;
}
