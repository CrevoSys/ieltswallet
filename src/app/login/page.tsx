import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = {
  title: "Log in or sign up | IELTS Wallet",
  robots: { index: false },
  // Reset links carry a code in the URL; never send it to other sites (e.g. the Unsplash photo).
  referrer: "no-referrer",
};

// useSearchParams() in AuthPage needs a Suspense boundary for static rendering.
export default function LoginPage() {
  return (
    <Suspense>
      <AuthPage />
    </Suspense>
  );
}
