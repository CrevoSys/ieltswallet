"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { MailCheck, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface CheckEmailViewProps {
  email: string;
  /** Called once the code is accepted; the parent signs the user in. */
  onVerified: () => Promise<void> | void;
  onBackToLogin: () => void;
}

export const CheckEmailView = ({ email, onVerified, onBackToLogin }: CheckEmailViewProps) => {
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await onVerified();
      } else {
        setError(data.message || "Could not verify the code.");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const resend = async () => {
    setIsResending(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/verify-email/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setCode("");
        setInfo("New code sent. Check your inbox and spam folder.");
      } else {
        setError(data.message || "Could not send a new code.");
      }
    } catch {
      setError("Could not send a new code. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <motion.div
      key="check-email"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-sm mx-auto text-center"
    >
      <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-6">
        <MailCheck className="w-10 h-10 text-blue-600" />
      </div>
      <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-2 tracking-tight">Verify your email</h2>
      <p className="text-sm text-muted-foreground font-medium mb-6">
        We sent a 6-digit code to <strong className="text-foreground break-all">{email}</strong>. It expires in 10
        minutes.
      </p>

      {error && (
        <div role="alert" className="mb-4 p-3 bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl font-semibold text-sm border border-red-500/20">
          {error}
        </div>
      )}
      {info && (
        <div role="status" className="mb-4 p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl font-semibold text-sm border border-emerald-500/20">
          {info}
        </div>
      )}

      <form onSubmit={verify} className="space-y-4">
        <label htmlFor="verify-code" className="sr-only">Verification code</label>
        <Input
          id="verify-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          placeholder="000000"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="h-14 rounded-xl text-center text-2xl font-black tracking-[0.5em] border border-border bg-muted/30 focus-visible:border-blue-500"
        />
        <Button
          type="submit"
          disabled={code.length !== 6 || isVerifying}
          className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
        >
          {isVerifying ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify and continue"}
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-between text-sm">
        <button type="button" onClick={onBackToLogin} className="font-bold text-muted-foreground hover:underline">
          Back to log in
        </button>
        <button type="button" onClick={resend} disabled={isResending} className="font-bold text-blue-600 hover:underline disabled:opacity-50">
          {isResending ? "Sending..." : "Resend code"}
        </button>
      </div>
    </motion.div>
  );
};
