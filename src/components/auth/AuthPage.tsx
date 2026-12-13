"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Users, ArrowLeft, Loader2 } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import ThemeLogo from "@/components/layout/ThemeLogo";
import Link from "next/link";

import { LoginForm } from "@/components/modals/auth/LoginForm";
import { SignupForm } from "@/components/modals/auth/SignupForm";
import { RoleSelection } from "@/components/modals/auth/RoleSelection";
import { OnboardingForm } from "@/components/modals/auth/OnboardingForm";
import { SuccessView } from "@/components/modals/auth/SuccessView";
import { CheckEmailView } from "@/components/modals/auth/CheckEmailView";
import { ForgotPasswordView } from "@/components/modals/auth/ForgotPasswordView";
import { clearProfileCache, getProfile, type ClientProfile } from "@/lib/profile-client";

type AuthMode = "login" | "signup";
type SignupStep = "details" | "role" | "onboarding";

// next-auth sends OAuth failures back here as ?error=<code>.
const OAUTH_ERRORS: Record<string, string> = {
  OAuthAccountNotLinked: "This email is already registered with a different sign-in method. Log in with your password.",
  AccessDenied: "Sign-in was cancelled.",
};

/** Where to go after login: the page that sent the user here (same site only), else the dashboard. */
function safeDestination(callbackUrl: string | null) {
  if (!callbackUrl) return "/dashboard";
  try {
    const target = new URL(callbackUrl, window.location.origin);
    if (target.origin !== window.location.origin || target.pathname === "/login") return "/dashboard";
    return target.pathname + target.search + target.hash;
  } catch {
    return "/dashboard";
  }
}

export const AuthPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>(searchParams.get("mode") === "signup" ? "signup" : "login");
  const [signupStep, setSignupStep] = useState<SignupStep>("details");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(() => OAUTH_ERRORS[searchParams.get("error") ?? ""] ?? (searchParams.get("error") ? "Sign-in failed. Please try again." : ""));
  const [success, setSuccess] = useState(false);
  // Email that was just registered and must be verified before logging in.
  const [verifyEmail, setVerifyEmail] = useState("");
  // true when the code screen opened from a refused login, so it must send the code itself.
  const [sendCodeOnOpen, setSendCodeOnOpen] = useState(false);
  // Set (possibly to "") while the forgot-password flow is open; holds the email to pre-fill.
  // The reset email's button links here with ?reset=1&email=…&code=…, which opens that flow pre-filled.
  const [forgotEmail, setForgotEmail] = useState<string | null>(() =>
    searchParams.get("reset") ? searchParams.get("email") ?? "" : null
  );
  const [resetCode] = useState(() => (searchParams.get("reset") ? searchParams.get("code") ?? "" : ""));

  // Don't leave the reset code in the address bar, history or anything copied from it.
  useEffect(() => {
    if (!searchParams.get("reset")) return;
    const url = new URL(window.location.href);
    ["reset", "email", "code"].forEach((k) => url.searchParams.delete(k));
    window.history.replaceState(null, "", url.pathname + url.search);
  }, [searchParams]);

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"Individual" | "Institute">("Individual");

  // Onboarding States
  const [onboardingData, setOnboardingData] = useState({
    testType: "",
    targetBand: "",
    examDate: "",
    learningType: "",
    currentEducation: "",
    targetCountry: "",
    targetLearningLength: "",
    instituteName: "",
    estimatedStudents: "",
  });

  const { data: session, status, update: updateSession } = useSession();
  // Set once onboarding is saved, so the (now stale) profile can't reopen the form.
  const onboardedRef = useRef(false);

  // Once logged in, load the profile to decide: personalisation first, or straight on to the app.
  const sessionEmail = session?.user?.email;
  const [profile, setProfile] = useState<ClientProfile | null | undefined>(undefined);
  useEffect(() => {
    if (!sessionEmail) return;
    let active = true;
    getProfile(sessionEmail).then((p) => active && setProfile(p));
    return () => {
      active = false;
    };
  }, [sessionEmail]);
  const needsOnboarding = !!profile && !profile.onboardingData?.completed;

  useEffect(() => {
    if (!session?.user || profile === undefined || onboardedRef.current) return;
    if (needsOnboarding) {
      setRole(session.user.role === "Institute" ? "Institute" : "Individual");
      setMode("signup");
      setSignupStep("onboarding");
      setSuccess(false);
      setVerifyEmail("");
      setForgotEmail(null);
      return;
    }
    // Already set up: leave the login page (after the success message, if one is showing).
    const t = setTimeout(() => router.replace(safeDestination(searchParams.get("callbackUrl"))), success ? 1200 : 0);
    return () => clearTimeout(t);
  }, [session, profile, needsOnboarding, success, router, searchParams]);

  const handleRegisterNext = async () => {
    setIsLoading(true);
    setError("");

    try {
      if (session?.user) {
        // Just update the role for existing (social) user
        const res = await fetch("/api/user/role", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        });

        if (res.ok) {
          await updateSession({ role });
          setSignupStep("onboarding");
        } else {
          const data = await res.json();
          setError(data.message || "Failed to update role");
        }
      } else {
        // New email/password account: create it and ask for verification.
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          // Password stays in memory only until the code is verified, to sign straight in.
          setSendCodeOnOpen(false); // register already sent the code
          setVerifyEmail(email);
        } else {
          setError(data.message || "Registration failed");
          setSignupStep("details");
        }
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Code accepted: sign in with the password typed a moment ago, then go to personalisation.
  const handleVerified = async () => {
    const result = await signIn("credentials", { email: verifyEmail, password, redirect: false });
    setVerifyEmail("");
    setPassword("");
    // !ok without an error = no session was made (CSRF / domain mismatch), so treat it as a failure too.
    if (result?.error || !result?.ok) {
      setMode("login");
      setError("Email verified! Please log in.");
      return;
    }
    setMode("signup");
    setSignupStep("onboarding");
  };

  // Login was refused because the email isn't verified: send a fresh code and show the code screen.
  const handleNeedsVerification = (loginEmail: string, loginPassword: string) => {
    setEmail(loginEmail);
    setPassword(loginPassword);
    setError("");
    setSendCodeOnOpen(true);
    setVerifyEmail(loginEmail);
  };

  // Password reset worked: sign in with the new password straight away.
  const handlePasswordReset = async (resetEmail: string, newPassword: string) => {
    const result = await signIn("credentials", { email: resetEmail, password: newPassword, redirect: false });
    setForgotEmail(null);
    setMode("login");
    if (result?.error || !result?.ok) {
      setError("Password updated! Please log in.");
      return;
    }
    setSuccess(true);
  };

  const handleOnboardingSubmit = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Save onboarding data (only reachable when logged in)
      const res = await fetch("/api/user/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ onboardingData }),
      });

      if (res.ok) {
        onboardedRef.current = true;
        clearProfileCache();
        setSuccess(true);
        setTimeout(() => router.replace(safeDestination(searchParams.get("callbackUrl"))), 1500);
      } else {
        const data = await res.json();
        setError(data.message || "Failed to save onboarding info");
      }
    } catch (e) {
      console.error(e);
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // A logged-in visitor is only here for personalisation; show a spinner while we find out.
  const deciding = status === "loading" || (!!session?.user && profile === undefined && !success);

  return (
    <div className="min-h-dvh w-full bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Left: photo panel (stays put while the form side scrolls) */}
      <aside className="hidden lg:flex sticky top-0 h-dvh text-white flex-col justify-between p-12 xl:p-14 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80"
          alt="Students studying together on laptops"
          fill
          sizes="(min-width: 1280px) 45vw, 50vw"
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-900/60 to-blue-900/30" />

        <Link href="/" className="relative z-10 inline-flex w-fit">
          <Image src="/assets/logo-dark.webp" width={738} height={338} sizes="160px" alt="IELTS Wallet" className="h-16 w-auto drop-shadow-lg" />
        </Link>

        <div className="relative z-10 max-w-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="text-4xl xl:text-5xl font-black mb-4 leading-tight">
                {mode === "login" ? "Your band score is waiting." : "Start your journey to Band 8+."}
              </h1>
              <p className="text-blue-100/90 text-lg font-medium leading-relaxed">
                {mode === "login"
                  ? "Pick up where you left off with your AI tutor and progress tracking."
                  : "AI writing reviews, speaking mocks and a study plan built around you."}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex items-center gap-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 w-fit">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-blue-200" />
              <div className="text-sm">
                <div className="font-bold">25K+</div>
                <div className="text-blue-200/80 text-xs">Active students</div>
              </div>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="flex items-center gap-3">
              <Star className="w-5 h-5 text-amber-300 fill-amber-300" />
              <div className="text-sm">
                <div className="font-bold">AI band scoring</div>
                <div className="text-blue-200/80 text-xs">Instant feedback</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right: forms */}
      <main className="min-h-dvh flex flex-col px-4 sm:px-10 py-6 sm:py-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="lg:hidden">
            <ThemeLogo sizes="96px" priority className="h-10 w-auto" />
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-md">
            {deciding ? (
              <div className="flex justify-center py-20" role="status" aria-label="Loading">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {success ? (
                  <SuccessView mode={mode} />
                ) : forgotEmail !== null ? (
                  <motion.div key="forgot" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <ForgotPasswordView
                      initialEmail={forgotEmail}
                      initialCode={resetCode}
                      onReset={handlePasswordReset}
                      onBackToLogin={() => {
                        setForgotEmail(null);
                        setError("");
                      }}
                    />
                  </motion.div>
                ) : verifyEmail ? (
                  <CheckEmailView
                    email={verifyEmail}
                    onVerified={handleVerified}
                    sendOnOpen={sendCodeOnOpen}
                    onBackToLogin={() => {
                      setSendCodeOnOpen(false);
                      setVerifyEmail("");
                      setPassword("");
                      setSignupStep("details");
                      setMode("login");
                    }}
                  />
                ) : mode === "login" ? (
                  <motion.div key="login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <LoginForm
                      onSuccess={() => setSuccess(true)}
                      onNeedsVerification={handleNeedsVerification}
                      onForgotPassword={(typed) => {
                        setError("");
                        setForgotEmail(typed);
                      }}
                      onSwitchToSignup={() => {
                        setError("");
                        setMode("signup");
                      }}
                      isLoading={isLoading}
                      setIsLoading={setIsLoading}
                      error={error}
                      setError={setError}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={signupStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="w-full"
                  >
                    {signupStep === "details" && (
                      <SignupForm
                        name={name}
                        setName={setName}
                        email={email}
                        setEmail={setEmail}
                        password={password}
                        setPassword={setPassword}
                        onNext={() => setSignupStep("role")}
                        onSwitchToLogin={() => {
                          setError("");
                          setMode("login");
                        }}
                        error={error}
                      />
                    )}
                    {signupStep === "role" && (
                      <RoleSelection
                        role={role}
                        setRole={setRole}
                        onBack={() => setSignupStep("details")}
                        onNext={handleRegisterNext}
                        isLoading={isLoading}
                      />
                    )}
                    {signupStep === "onboarding" && (
                      <OnboardingForm
                        role={role}
                        onboardingData={onboardingData}
                        setOnboardingData={setOnboardingData}
                        onBack={session?.user ? undefined : () => setSignupStep("role")}
                        onSubmit={handleOnboardingSubmit}
                        isLoading={isLoading}
                        error={error}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
