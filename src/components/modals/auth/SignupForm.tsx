"use client";

import React, { useState } from "react";
import { User, Mail, Lock, ChevronRight, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SocialAuthButtons } from "./SocialAuthButtons";
import { inputClass } from "./LoginForm";

interface SignupFormProps {
  name: string;
  setName: (name: string) => void;
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  onNext: () => void;
  onSwitchToLogin: () => void;
  error: string;
}

export const SignupForm = ({
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  onNext,
  onSwitchToLogin,
  error,
}: SignupFormProps) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="mb-7">
        <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-1.5 tracking-tight">Create your account</h2>
        <p className="text-sm text-muted-foreground font-medium">Start free. No credit card needed.</p>
      </div>

      <SocialAuthButtons />

      {error && (
        <div role="alert" className="mt-5 p-3 bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl font-semibold text-sm border border-red-500/20">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onNext();
        }}
        className="mt-5 space-y-4"
      >
        <div className="space-y-1.5">
          <label htmlFor="signup-name" className="text-sm font-semibold text-foreground">Full name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
            <Input
              id="signup-name"
              autoComplete="name"
              placeholder="John Doe"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="signup-email" className="text-sm font-semibold text-foreground">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
            <Input
              id="signup-email"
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
          <label htmlFor="signup-password" className="text-sm font-semibold text-foreground">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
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
          type="submit"
          className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/25 transition-all group"
          disabled={!name || !email || !password}
        >
          Continue
          <ChevronRight className="ml-1.5 w-5 h-5 transition-transform group-hover:translate-x-1" />
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-muted-foreground font-medium">
        Already have an account?{" "}
        <button onClick={onSwitchToLogin} className="text-blue-600 font-bold hover:underline">
          Sign in
        </button>
      </p>
    </div>
  );
};
