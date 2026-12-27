"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { VisitorStatsProvider } from "@/components/VisitorStats";

export function SiteChrome({
  children,
  header,
  footer,
  popup,
}: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  popup: ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return <div className="admin-area">{children}</div>;
  }

  return (
    <VisitorStatsProvider>
      <a className="skip-link" href="#konten-utama">Lewati ke konten</a>
      {header}
      <main id="konten-utama">{children}</main>
      {footer}
      {popup}
    </VisitorStatsProvider>
  );
}
