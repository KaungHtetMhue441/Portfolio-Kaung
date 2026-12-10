import { setRequestLocale } from "next-intl/server";
import LearnerDashboard from "./LearnerDashboard";

export const instant = false;

export default async function LearnerPage({ params }: PageProps<"/[locale]/learner">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LearnerDashboard />;
}
