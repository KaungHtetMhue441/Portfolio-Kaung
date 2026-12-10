import type { ReactNode } from "react";
import LearnerShell from "./LearnerShell";

export default function LearnerLayout({ children }: { children: ReactNode }) {
  return <LearnerShell>{children}</LearnerShell>;
}
