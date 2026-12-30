import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Dashboard — Jax Portfolio CMS",
  description: "Private CMS dashboard for managing Zayyar Ye Yint's portfolio.",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return <DashboardShell />;
}
