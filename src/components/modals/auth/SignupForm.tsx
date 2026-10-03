"use client";

import React from "react";
import { User, Mail, Lock, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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
  return (
    <div className="w-full">
      <div className="mb-6 sm:mb-10">
        <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-1 sm:mb-2 tracking-tight">Create Account</h2>
        <p className="text-sm sm:text-base text-muted-foreground font-medium">Step 1 of 2: Basic Information</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 text-red-500 rounded-2xl font-bold text-sm border border-red-500/20 italic">
          * {error}
        </div>
      )}

      <div className="space-y-3 sm:space-y-4">
        <div className="space-y-1.5 sm:space-y-2">
          <label className="text-xs sm:text-sm font-bold text-foreground ml-1">Full Name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground/60" />
            <Input
              placeholder="John Doe"
              className="pl-11 sm:pl-12 h-12 sm:h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5 sm:space-y-2">
          <label className="text-xs sm:text-sm font-bold text-foreground ml-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground/60" />
            <Input
              type="email"
              placeholder="name@example.com"
              className="pl-11 sm:pl-12 h-12 sm:h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5 sm:space-y-2">
          <label className="text-xs sm:text-sm font-bold text-foreground ml-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground/60" />
            <Input
              type="password"
              placeholder="••••••••"
              className="pl-11 sm:pl-12 h-12 sm:h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
        <Button
          onClick={onNext}
          className="w-full h-12 sm:h-14 rounded-2xl bg-primary hover:opacity-90 text-white font-bold text-base sm:text-lg mt-4 sm:mt-8 transition-all group shadow-xl shadow-primary/20"
          disabled={!name || !email || !password}
        >
          Continue
          <ChevronRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>

      <div className="mt-6 sm:mt-8 text-center text-sm sm:text-base">
        <p className="text-muted-foreground font-medium">
          Already have an account?{" "}
          <button onClick={onSwitchToLogin} className="text-blue-600 font-bold hover:underline">
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
};
