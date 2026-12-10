export const instant = false;

import { setRequestLocale } from "next-intl/server";
import LearnPlayer from "./LearnPlayer";

export const instant = false;

export default async function LearnPage({
  params,
}: PageProps<"/[locale]/learner/courses/[id]/learn">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <LearnPlayer courseId={Number(id)} />;
}
