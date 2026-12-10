import type { ReactNode } from "react";

export default function AdminPageHeader({ action }: { eyebrow?: string; title?: ReactNode; description?: ReactNode; action?: ReactNode }) {
  if (!action) return null;
  return <div className="mb-5 flex justify-end">{action}</div>;
}
