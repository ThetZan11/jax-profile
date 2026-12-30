import type { Metadata } from "next";
import { LoginScreen } from "@/components/dashboard/LoginScreen";

export const metadata: Metadata = {
  title: "Sign In — Jax Portfolio Dashboard",
  description: "Owner sign-in for the Jax portfolio dashboard.",
  robots: { index: false, follow: false },
};

export default function DashboardLoginPage() {
  return <LoginScreen />;
}
