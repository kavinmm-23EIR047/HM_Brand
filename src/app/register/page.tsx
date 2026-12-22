import type { Metadata } from "next";
import { AuthForm } from "@/app/_pages/auth/AuthForm";

export const metadata: Metadata = {
  title: "Create Account | HM Agarbattis",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
