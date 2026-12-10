import type { ReactNode } from "react";
import SiteFooter from "@/components/layouts/SiteFooter";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div id="top" className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}
