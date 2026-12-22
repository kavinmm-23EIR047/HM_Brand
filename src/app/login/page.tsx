import type { Metadata } from "next";
import { AuthForm } from "@/app/_pages/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign In | HM Agarbattis",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
