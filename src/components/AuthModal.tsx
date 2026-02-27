"use client";

import React, { useState, useEffect } from "react";
import { useLenis } from "lenis/react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Github,
  User, 
  Mail, 
  Lock, 
  CheckCircle2,
  ChevronRight,
  Building2,
  X,
  Star,
  Users,
  GraduationCap,
  Globe2,
  Calendar,
  BookOpen
} from "lucide-react";
import gsap from "gsap";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "signup";
type SignupStep = "details" | "role" | "onboarding";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
}

const FlowerShape = () => (
  <svg className="absolute top-0 right-0 w-64 h-64 opacity-10 -mr-16 -mt-16 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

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
  const lenis = useLenis();
  const onboardingRef = React.useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (isOpen) {
      lenis?.stop();
    } else {
      lenis?.start();
    }
  }, [isOpen, lenis]);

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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        setSuccess(true);
        setTimeout(handleClose, 2000);
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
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
        // Step 2: Proceed to onboarding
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

  const handleSocialLogin = (provider: string) => {
    signIn(provider, { callbackUrl: "/" });
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[95vw] md:max-w-[1000px] p-0 border-none bg-transparent shadow-none overflow-visible [&>button]:hidden">
        <div className="relative bg-card rounded-[48px] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] w-full">
          {/* Close Button Inside Relative Container */}
          <button 
            onClick={handleClose}
            className="absolute top-6 right-6 z-50 w-10 h-10 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center transition-colors text-muted-foreground"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Side: Branding (Always Visible in Design) */}
          <div className="w-full md:w-[42%] bg-gradient-to-br from-blue-600 to-indigo-700 p-12 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full blur-3xl -ml-32 -mb-32" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-12">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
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
                {mode === "login" ? (
                  <motion.div
                    key="login-brand"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h2 className="text-4xl font-black mb-6 leading-tight">Welcome Back to IELTS Wallet.</h2>
                    <p className="text-blue-100 text-lg font-medium leading-relaxed opacity-90">
                      Sign in to continue your journey. Your AI tutor and progress are waiting for you.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="signup-brand"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h2 className="text-4xl font-black mb-6 leading-tight">Join the Future of IELTS.</h2>
                    <p className="text-blue-100 text-lg font-medium leading-relaxed opacity-90">
                      Create an account to unlock AI-powered writing reviews, speaking mocks, and more.
                    </p>
                  </motion.div>
                )}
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
          <div className="flex-1 p-12 bg-card relative overflow-hidden flex flex-col justify-center">
            <FlowerShape />
            
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-10"
                >
                  <div className="w-24 h-24 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-12 h-12 text-green-500" />
                  </div>
                  <h3 className="text-3xl font-black text-foreground mb-2">{mode === "login" ? "Welcome Back!" : "Account Created!"}</h3>
                  <p className="text-muted-foreground font-medium text-lg">
                    Redirecting you to the dashboard...
                  </p>
                  <div className="mt-8 w-48 h-1.5 bg-muted rounded-full overflow-hidden mx-auto">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.5, ease: "easeInOut" }}
                      className="h-full bg-green-500"
                    />
                  </div>
                </motion.div>
              ) : mode === "login" ? (
                <motion.div
                  key="login-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="mb-10">
                    <h2 className="text-3xl font-black text-foreground mb-2 tracking-tight">Sign In</h2>
                    <p className="text-muted-foreground font-medium">Access your personal workspace.</p>
                  </div>

                  {error && (
                    <div className="mb-6 p-4 bg-red-500/10 text-red-500 rounded-2xl font-bold text-sm border border-red-500/20 italic">
                      * {error}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <button 
                      onClick={() => handleSocialLogin("google")}
                      className="flex items-center justify-center gap-2 h-14 rounded-2xl border-2 border-border hover:bg-muted/50 transition-all font-bold text-sm"
                    >
                      <Image src="https://authjs.dev/img/providers/google.svg" width={20} height={20} alt="Google" />
                      Google
                    </button>
                    <button 
                      onClick={() => handleSocialLogin("github")}
                      className="flex items-center justify-center gap-2 h-14 rounded-2xl border-2 border-border bg-zinc-950/80 hover:bg-zinc-900 text-white transition-all font-bold text-sm"
                    >
                      <Github className="w-5 h-5" />
                      GitHub
                    </button>
                  </div>

                  <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-4 text-muted-foreground/60 font-bold">Or use email</span>
                    </div>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground ml-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
                        <Input
                          type="email"
                          placeholder="name@example.com"
                          className="pl-12 h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground ml-1">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
                        <Input
                          type="password"
                          placeholder="••••••••"
                          className="pl-12 h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <Button 
                      className="w-full h-14 rounded-2xl bg-primary hover:opacity-90 text-white font-bold text-lg mt-4 shadow-xl shadow-primary/20 transition-all"
                      disabled={isLoading}
                    >
                      {isLoading ? "Signing in..." : "Login to Account"}
                    </Button>
                  </form>

                  <div className="mt-8 text-center">
                    <p className="text-muted-foreground font-medium">
                      New to IELTS Wallet?{" "}
                      <button onClick={() => setMode("signup")} className="text-blue-600 font-bold hover:underline">
                        Create Account
                      </button>
                    </p>
                  </div>
                </motion.div>
              ) : signupStep === "details" ? (
                <motion.div
                  key="signup-details"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <div className="mb-10">
                    <h2 className="text-3xl font-black text-foreground mb-2 tracking-tight">Create Account</h2>
                    <p className="text-muted-foreground font-medium">Step 1 of 2: Basic Information</p>
                  </div>

                  {error && (
                    <div className="mb-4 p-4 bg-red-500/10 text-red-500 rounded-2xl font-bold text-sm border border-red-500/20 italic">
                      * {error}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <button 
                      onClick={() => handleSocialLogin("google")}
                      className="flex items-center justify-center gap-2 h-14 rounded-2xl border-2 border-border hover:bg-muted/50 transition-all font-bold text-sm"
                    >
                      <Image src="https://authjs.dev/img/providers/google.svg" width={20} height={20} alt="Google" />
                      Google
                    </button>
                    <button 
                      onClick={() => handleSocialLogin("github")}
                      className="flex items-center justify-center gap-2 h-14 rounded-2xl border-2 border-border hover:bg-muted/50 transition-all font-bold text-sm"
                    >
                      <Github className="w-5 h-5" />
                      GitHub
                    </button>
                  </div>

                  <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-4 text-muted-foreground/60 font-bold">Or use email</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground ml-1">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
                        <Input
                          placeholder="John Doe"
                          className="pl-12 h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground ml-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
                        <Input
                          type="email"
                          placeholder="name@example.com"
                          className="pl-12 h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground ml-1">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/60" />
                        <Input
                          type="password"
                          placeholder="••••••••"
                          className="pl-12 h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                    </div>
                    <Button 
                      onClick={() => setSignupStep("role")}
                      className="w-full h-14 rounded-2xl bg-primary hover:opacity-90 text-white font-bold text-lg mt-8 transition-all group shadow-xl shadow-primary/20"
                      disabled={!name || !email || !password}
                    >
                      Continue
                      <ChevronRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </div>

                  <div className="mt-8 text-center">
                    <p className="text-muted-foreground font-medium">
                      Already have an account?{" "}
                      <button onClick={() => setMode("login")} className="text-blue-600 font-bold hover:underline">
                        Sign In
                      </button>
                    </p>
                  </div>
                </motion.div>
              ) : signupStep === "role" ? (
                <motion.div
                  key="signup-role"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <div className="mb-10">
                    <button 
                      onClick={() => setSignupStep("details")}
                      className="text-sm font-bold text-blue-600 hover:underline mb-4 flex items-center"
                    >
                      ← Back to details
                    </button>
                    <h2 className="text-3xl font-black text-foreground mb-2 tracking-tight">Select Role</h2>
                    <p className="text-muted-foreground font-medium">Step 2 of 2: Workspace Type</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <button
                      onClick={() => setRole("Individual")}
                      className={cn(
                        "p-6 rounded-[32px] border-2 transition-all text-left relative overflow-hidden group h-32",
                        role === "Individual" 
                          ? "bg-blue-500/10 border-blue-500 shadow-lg shadow-blue-500/10" 
                          : "bg-muted border-transparent hover:border-border"
                      )}
                    >
                      <div className="relative z-10 flex items-center gap-6">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg",
                          role === "Individual" ? "bg-blue-500 text-white" : "bg-card text-muted-foreground/40"
                        )}>
                          <User className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-foreground mb-0.5">Individual</h4>
                          <p className="text-sm text-muted-foreground font-medium italic">Standard preparation.</p>
                        </div>
                      </div>
                      {role === "Individual" && (
                        <div className="absolute right-6 top-1/2 -translate-y-1/2">
                          <CheckCircle2 className="w-8 h-8 text-blue-500" />
                        </div>
                      )}
                    </button>

                    <button
                      onClick={() => setRole("Institute")}
                      className={cn(
                        "p-6 rounded-[32px] border-2 transition-all text-left relative overflow-hidden group h-32",
                        role === "Institute" 
                          ? "bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-500/10" 
                          : "bg-muted border-transparent hover:border-border"
                      )}
                    >
                      <div className="relative z-10 flex items-center gap-6">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg",
                          role === "Institute" ? "bg-purple-500 text-white" : "bg-card text-muted-foreground/40"
                        )}>
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-foreground mb-0.5">Institute</h4>
                          <p className="text-sm text-muted-foreground font-medium italic">Management/B2B.</p>
                        </div>
                      </div>
                      {role === "Institute" && (
                        <div className="absolute right-6 top-1/2 -translate-y-1/2">
                          <CheckCircle2 className="w-8 h-8 text-purple-500" />
                        </div>
                      )}
                    </button>
                  </div>

                  <Button 
                    onClick={handleRegister}
                    className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:opacity-90 text-white font-bold text-lg mt-10 shadow-xl transition-all"
                    disabled={isLoading}
                  >
                    {isLoading ? "Processing..." : "Continue to Onboarding"}
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="signup-onboarding"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  ref={onboardingRef}
                  className="w-full"
                >
                  <div className="mb-8 onboarding-item">
                    <button 
                      onClick={() => setSignupStep("role")}
                      className="text-sm font-bold text-blue-600 hover:underline mb-4 flex items-center"
                    >
                      ← Back to role
                    </button>
                    <h2 className="text-3xl font-black text-foreground mb-2 tracking-tight">Tell us more</h2>
                    <p className="text-muted-foreground font-medium">Help us personalize your experience.</p>
                  </div>

                  {error && (
                    <div className="mb-4 p-4 bg-red-500/10 text-red-500 rounded-2xl font-bold text-sm border border-red-500/20 italic onboarding-item">
                      * {error}
                    </div>
                  )}

                  <div className="space-y-5">
                    {role === "Individual" ? (
                      <>
                        <div className="space-y-2 onboarding-item">
                          <label className="text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-blue-500" /> Learning Type
                          </label>
                          <select 
                            className="w-full h-14 px-4 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium bg-card appearance-none"
                            value={onboardingData.learningType}
                            onChange={(e) => setOnboardingData({...onboardingData, learningType: e.target.value})}
                          >
                            <option value="">Select learning type</option>
                            <option value="Self-study">Self-study</option>
                            <option value="Tutor">With Private Tutor</option>
                            <option value="Coaching">Coaching Center</option>
                          </select>
                        </div>

                        <div className="space-y-2 onboarding-item">
                          <label className="text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-blue-500" /> Current Education
                          </label>
                          <Input
                            placeholder="e.g. Undergraduate (CS)"
                            className="h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
                            value={onboardingData.currentEducation}
                            onChange={(e) => setOnboardingData({...onboardingData, currentEducation: e.target.value})}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4 onboarding-item">
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                              <Globe2 className="w-4 h-4 text-blue-500" /> Target Country
                            </label>
                            <Input
                              placeholder="e.g. Canada"
                              className="h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
                              value={onboardingData.targetCountry}
                              onChange={(e) => setOnboardingData({...onboardingData, targetCountry: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-blue-500" /> Study Duration
                            </label>
                            <select 
                              className="w-full h-14 px-4 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium bg-card appearance-none"
                              value={onboardingData.targetLearningLength}
                              onChange={(e) => setOnboardingData({...onboardingData, targetLearningLength: e.target.value})}
                            >
                              <option value="">Duration</option>
                              <option value="1 month">1 Month</option>
                              <option value="3 months">3 Months</option>
                              <option value="6 months">6 Months</option>
                              <option value="1 year">1 Year+</option>
                            </select>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-2 onboarding-item">
                        <label className="text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-purple-500" /> Institute Name
                        </label>
                        <Input
                          placeholder="e.g. Cambridge Academy"
                          className="h-14 rounded-2xl border-2 border-border focus:border-purple-500 focus:ring-0 transition-all font-medium"
                          value={onboardingData.instituteName}
                          onChange={(e) => setOnboardingData({...onboardingData, instituteName: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2 onboarding-item mt-4">
                        <label className="text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                          <Users className="w-4 h-4 text-purple-500" /> Estimated Students
                        </label>
                        <select 
                          className="w-full h-14 px-4 rounded-2xl border-2 border-border focus:border-purple-500 focus:ring-0 transition-all font-medium bg-card appearance-none"
                          value={onboardingData.estimatedStudents}
                          onChange={(e) => setOnboardingData({...onboardingData, estimatedStudents: e.target.value})}
                        >
                          <option value="">Select range</option>
                          <option value="1-50">1-50 Students</option>
                          <option value="51-200">51-200 Students</option>
                          <option value="201-500">201-500 Students</option>
                          <option value="500+">500+ Students</option>
                        </select>
                      </div>
                    </>
                    )}

                    <Button 
                      onClick={handleOnboardingSubmit}
                      className={cn(
                        "w-full h-14 rounded-2xl text-white font-bold text-lg mt-6 shadow-xl transition-all onboarding-item",
                        role === "Individual" 
                          ? "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20" 
                          : "bg-purple-600 hover:bg-purple-700 shadow-purple-500/20"
                      )}
                      disabled={isLoading || (role === "Individual" ? (!onboardingData.learningType || !onboardingData.targetCountry) : !onboardingData.instituteName)}
                    >
                      {isLoading ? "Saving..." : "Start Exploring"}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>

  );
};
