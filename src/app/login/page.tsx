import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = {
  title: "Log in or sign up | IELTS Wallet",
  robots: { index: false },
};

// useSearchParams() in AuthPage needs a Suspense boundary for static rendering.
export default function LoginPage() {
  return (
    <Suspense>
      <AuthPage />
    </Suspense>
  );
}
