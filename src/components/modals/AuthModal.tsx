"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Users, X } from "lucide-react";
import gsap from "gsap";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useSession, signIn } from "next-auth/react";
import Image from "next/image";

// Auth Sub-components
import { LoginForm } from "./auth/LoginForm";
import { SignupForm } from "./auth/SignupForm";
import { RoleSelection } from "./auth/RoleSelection";
import { OnboardingForm } from "./auth/OnboardingForm";
import { SuccessView } from "./auth/SuccessView";
import { CheckEmailView } from "./auth/CheckEmailView";
import { clearProfileCache } from "@/lib/profile-client";

type AuthMode = "login" | "signup";
type SignupStep = "details" | "role" | "onboarding";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
  /** Logged-in user who has not filled the personalisation step yet. */
  needsOnboarding?: boolean;
}


export const AuthModal = ({ isOpen, onClose, initialMode = "login", needsOnboarding = false }: AuthModalProps) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [signupStep, setSignupStep] = useState<SignupStep>("details");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  // Email that was just registered and must be verified before logging in.
  const [verifyEmail, setVerifyEmail] = useState("");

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

  const { data: session, update: updateSession } = useSession();
  const onboardingRef = useRef<HTMLDivElement>(null);
  // Set once onboarding is saved, so a late profile fetch can't reopen the form.
  const onboardedRef = useRef(false);

  useEffect(() => {
    if (signupStep === "onboarding" && onboardingRef.current) {
      gsap.fromTo(
        onboardingRef.current.querySelectorAll(".onboarding-item"),
        { opacity: 0, y: 30, scale: 0.95 },
        { 
          opacity: 1, 
          y: 0, 
          scale: 1, 
          duration: 0.6, 
          stagger: 0.1, 
          ease: "back.out(1.7)" 
        }
      );
    }
  }, [signupStep]);

  useEffect(() => {
    if (!isOpen || !session?.user || onboardedRef.current) return;
    if (needsOnboarding) {
      setRole(session.user.role === "Institute" ? "Institute" : "Individual");
      setMode("signup");
      setSignupStep("onboarding");
      setSuccess(false);
    } else if (!session.user.role) {
      setMode("signup");
      setSignupStep("role");
    }
  }, [session, isOpen, needsOnboarding]);

  // Stop the page behind the modal from scrolling while it is open.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setName("");
    setRole("Individual");
    setSignupStep("details");
    setError("");
    setSuccess(false);
    setVerifyEmail("");
  };

  const handleClose = () => {
    onClose();
    setTimeout(resetForm, 300);
  };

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
        // New email/password account: create it and ask for verification. Personalisation
        // happens after the first login (Navbar opens it for users who haven't done it).
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          // Password stays in memory only until the code is verified, to sign straight in.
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
    if (result?.error) {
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
    setVerifyEmail(loginEmail);
    fetch("/api/verify-email/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail }),
    }).catch(() => {});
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
        setTimeout(handleClose, 2000);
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

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[calc(100vw-32px)] md:max-w-[1000px] p-0 border-none bg-transparent shadow-none overflow-y-auto max-h-[95vh] sm:overflow-visible [&>button]:hidden">
        <div className="relative bg-card rounded-[24px] sm:rounded-[32px] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px] md:min-h-[640px] w-full border border-border/50">
          <button
            onClick={handleClose}
            aria-label="Close"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 w-9 h-9 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center transition-colors text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left Side: Photo */}
          <div className="hidden md:flex md:w-[45%] relative text-white flex-col justify-between p-10 overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80"
              alt="Students studying together on laptops"
              fill
              sizes="450px"
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-900/60 to-blue-900/30" />

            <div className="relative z-10 flex items-center gap-2.5">
              <div className="w-10 h-10 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center">
                <Image src="/assets/logo.png" width={24} height={24} alt="" style={{ width: "auto", height: "auto" }} />
              </div>
              <span className="font-black text-lg tracking-tight">IELTS WALLET</span>
            </div>

            <div className="relative z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className="text-3xl lg:text-4xl font-black mb-3 leading-tight">
                    {mode === "login" ? "Your band score is waiting." : "Start your journey to Band 8+."}
                  </h2>
                  <p className="text-blue-100/90 text-base font-medium leading-relaxed">
                    {mode === "login"
                      ? "Pick up where you left off with your AI tutor and progress tracking."
                      : "AI writing reviews, speaking mocks and a study plan built around you."}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex items-center gap-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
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
          </div>

          {/* Right Side: Forms */}
          <div className="flex-1 px-6 py-10 sm:p-12 bg-background relative overflow-hidden flex flex-col justify-center">
            
            <AnimatePresence mode="wait">
              {success ? (
                <SuccessView mode={mode} />
              ) : verifyEmail ? (
                <CheckEmailView
                  email={verifyEmail}
                  onVerified={handleVerified}
                  onBackToLogin={() => {
                    setVerifyEmail("");
                    setPassword("");
                    setSignupStep("details");
                    setMode("login");
                  }}
                />
              ) : mode === "login" ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <LoginForm
                    onSuccess={() => setSuccess(true)}
                    onNeedsVerification={handleNeedsVerification}
                    onSwitchToSignup={() => setMode("signup")}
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
                      onSwitchToLogin={() => setMode("login")}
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
                    <div ref={onboardingRef}>
                      <OnboardingForm
                        role={role}
                        onboardingData={onboardingData}
                        setOnboardingData={setOnboardingData}
                        onBack={session?.user ? undefined : () => setSignupStep("role")}
                        onSubmit={handleOnboardingSubmit}
                        isLoading={isLoading}
                        error={error}
                      />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
