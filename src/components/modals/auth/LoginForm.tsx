"use client";

import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";
import { SocialAuthButtons } from "./SocialAuthButtons";
import { EMAIL_NOT_VERIFIED } from "@/lib/auth/password-rules";

interface LoginFormProps {
  /** Login refused because the email isn't verified yet. */
  onNeedsVerification: (email: string, password: string) => void;
  /** Opens the reset flow, pre-filled with whatever email was typed. */
  onForgotPassword: (email: string) => void;
  onSuccess: () => void;
  onSwitchToSignup: () => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string;
  setError: (error: string) => void;
}

export const inputClass =
  "pl-11 h-12 rounded-xl border border-border bg-muted/30 focus-visible:bg-background focus-visible:border-blue-500 focus-visible:ring-4 focus-visible:ring-blue-500/10 transition-all font-medium";

export const LoginForm = ({
  onNeedsVerification,
  onForgotPassword,
  onSuccess,
  onSwitchToSignup,
  isLoading,
  setIsLoading,
  error,
  setError,
}: LoginFormProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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

      if (result?.error === EMAIL_NOT_VERIFIED) {
        onNeedsVerification(email, password);
      } else if (result?.error) {
        // Our authorize() messages are safe to show (e.g. the rate-limit one); anything else gets the generic text.
        setError(result.error === "CredentialsSignin" ? "Invalid email or password" : result.error);
      } else if (!result?.ok) {
        // No error but no session either (e.g. a CSRF failure or a NEXTAUTH_URL / domain mismatch).
        setError("Couldn't sign in. Please refresh the page and try again.");
      } else {
        onSuccess();
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="mb-7">
        <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-1.5 tracking-tight">Welcome back</h2>
        <p className="text-sm text-muted-foreground font-medium">Sign in to continue your IELTS prep.</p>
      </div>

      <SocialAuthButtons />

      {error && (
        <div role="alert" className="mt-5 p-3 bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl font-semibold text-sm border border-red-500/20">
          {error}
        </div>
      )}


      <form onSubmit={handleLogin} className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-sm font-semibold text-foreground">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm font-semibold text-foreground">Password</label>
            <button
              type="button"
              onClick={() => onForgotPassword(email)}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className={`${inputClass} pr-11`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <Button
          className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/25 transition-all"
          disabled={isLoading}
        >
          {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Signing in...</> : "Sign in"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-muted-foreground font-medium">
        New to IELTS Wallet?{" "}
        <button onClick={onSwitchToSignup} className="text-blue-600 font-bold hover:underline">
          Create an account
        </button>
      </p>
    </div>
  );
};
