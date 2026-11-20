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
import { FlowerShape, SemiCircle } from "../ui/DecorativeShapes";

type AuthMode = "login" | "signup";
type SignupStep = "details" | "role" | "onboarding";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
}


export const AuthModal = ({ isOpen, onClose, initialMode = "login" }: AuthModalProps) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [signupStep, setSignupStep] = useState<SignupStep>("details");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"Individual" | "Institute">("Individual");
  
  // Onboarding States
  const [onboardingData, setOnboardingData] = useState({
    learningType: "",
    currentEducation: "",
    targetCountry: "",
    targetLearningLength: "",
    instituteName: "",
    estimatedStudents: "",
  });

  const { data: session, update: updateSession } = useSession();
  const onboardingRef = useRef<HTMLDivElement>(null);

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
    if (session?.user && !session.user.role && isOpen) {
      setMode("signup");
      setSignupStep("role");
    }
  }, [session, isOpen]);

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
        setSignupStep("onboarding");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboardingSubmit = async () => {
    setIsLoading(true);
    setError("");

    try {
      if (!session?.user) {
        // Complete actual registration for new credentials user first
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data.message || "Registration failed");
          setIsLoading(false);
          return;
        }

        // Sign in to get session
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          setError(result.error);
          setIsLoading(false);
          return;
        }
      }

      // Save onboarding data
      const res = await fetch("/api/user/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ onboardingData }),
      });

      if (res.ok) {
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
        <div className="relative bg-card rounded-[24px] sm:rounded-[48px] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px] md:min-h-[600px] w-full border border-border/50">
          <FlowerShape className="absolute top-1/2 -translate-y-1/2 -left-32 w-64 h-64 opacity-20 hidden md:block" />
          <SemiCircle className="absolute top-0 right-0 w-64 h-64 -mr-24 -mt-24 opacity-20 hidden md:block" />
          <button 
            onClick={handleClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center transition-colors text-muted-foreground"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Left Side: Branding */}
          <div className="hidden md:flex w-full md:w-[42%] bg-gradient-to-br from-blue-600 to-indigo-700 p-12 text-white flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full blur-3xl -ml-32 -mb-32" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-12">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <Image 
                    src="/assets/logo.png" 
                    width={24} 
                    height={24} 
                    alt="IELTS Wallet" 
                    priority
                    style={{ width: 'auto', height: 'auto' }}
                  />
                </div>
                <span className="font-black text-xl tracking-tight">IELTS WALLET</span>
              </div>
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h2 className="text-4xl font-black mb-6 leading-tight">
                    {mode === "login" ? "Welcome Back to IELTS Wallet." : "Join the Future of IELTS."}
                  </h2>
                  <p className="text-blue-100 text-lg font-medium leading-relaxed opacity-90">
                    {mode === "login" 
                      ? "Sign in to continue your journey. Your AI tutor and progress are waiting for you."
                      : "Create an account to unlock AI-powered writing reviews, speaking mocks, and more."}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Star className="w-5 h-5 text-blue-200 fill-blue-200/20" />
                </div>
                <div className="text-sm">
                  <div className="font-bold">Score 8.0+ Potential</div>
                  <div className="text-blue-200/80 font-medium">Real-time AI band scoring</div>
                </div>
              </div>
              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Users className="w-5 h-5 text-blue-200" />
                </div>
                <div className="text-sm">
                  <div className="font-bold">25K+ Active Students</div>
                  <div className="text-blue-200/80 font-medium">Learn with a global community</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Forms */}
          <div className="flex-1 p-6 sm:p-12 bg-background relative overflow-hidden flex flex-col justify-center">
            <FlowerShape className="absolute top-0 right-0 w-80 h-80 -mr-32 -mt-32 opacity-[0.03] text-foreground rotate-12" />
            
            <AnimatePresence mode="wait">
              {success ? (
                <SuccessView mode={mode} />
              ) : mode === "login" ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <LoginForm
                    onSuccess={() => setSuccess(true)}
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
                        onBack={() => setSignupStep("role")}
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
