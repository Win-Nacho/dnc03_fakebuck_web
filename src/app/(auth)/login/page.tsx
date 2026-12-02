import type { Metadata } from "next";
import { LoginCard } from "@/components/auth/login-card";

export const metadata: Metadata = {
  title: "Log in to Fakebuck",
};

export default function LoginPage() {
  return <LoginCard />;
}
