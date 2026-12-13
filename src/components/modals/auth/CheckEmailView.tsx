"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lock, LockOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OtpInput, OTP_LENGTH, emptyOtp } from "./OtpInput";

export const RESEND_COOLDOWN_S = 60;

interface CheckEmailViewProps {
  email: string;
  /** Called once the code is accepted; the parent signs the user in. */
  onVerified: () => Promise<void> | void;
  onBackToLogin: () => void;
  /** Send a fresh code when the screen opens (login refused for an unverified email), showing any send error here. */
  sendOnOpen?: boolean;
}

/** Lock badge with soft pulsing rings; swaps to an open lock when verified. */
export const LockBadge = ({ unlocked }: { unlocked: boolean }) => (
  <div className="relative w-24 h-24 mx-auto mb-7">
    {!unlocked &&
      [0, 1].map((i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute inset-0 rounded-full bg-blue-500/20"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 1.1, ease: "easeOut" }}
        />
      ))}
    <motion.div
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className={cn(
        "relative w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-colors duration-500",
        unlocked ? "bg-emerald-500 shadow-emerald-500/30" : "bg-blue-600 shadow-blue-600/30"
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={unlocked ? "open" : "locked"}
          initial={{ scale: 0.4, opacity: 0, y: 6 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.4, opacity: 0, y: -6 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
        >
          {unlocked ? <LockOpen className="w-10 h-10 text-white" /> : <Lock className="w-10 h-10 text-white" />}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  </div>
);

export const CheckEmailView = ({ email, onVerified, onBackToLogin, sendOnOpen = false }: CheckEmailViewProps) => {
  const [digits, setDigits] = useState<string[]>(emptyOtp);
  const [isVerifying, setIsVerifying] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_S);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const code = digits.join("");

  const verify = async (value: string) => {
    if (value.length !== OTP_LENGTH || isVerifying || unlocked) return;
    setIsVerifying(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUnlocked(true);
        // Let the unlock animation play before moving on.
        await new Promise((r) => setTimeout(r, 900));
        await onVerified();
        return;
      }
      setError(data.message || "Could not verify the code.");
      setDigits(emptyOtp());
      setShakeKey((k) => k + 1);
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const resend = async () => {
    setError("");
    setInfo("");
    setCooldown(RESEND_COOLDOWN_S);
    try {
      const res = await fetch("/api/verify-email/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDigits(emptyOtp());
        setInfo("New code sent. Check your inbox and spam folder.");
      } else {
        setError(data.message || "Could not send a new code.");
      }
    } catch {
      setError("Could not send a new code. Please try again.");
    }
  };

  // Ref, not state: StrictMode re-runs effects in dev, and each send counts against the resend rate limit.
  const sentOnOpen = useRef(false);
  useEffect(() => {
    if (!sendOnOpen || sentOnOpen.current) return;
    sentOnOpen.current = true;
    resend();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per open
  }, [sendOnOpen]);

  return (
    <motion.div
      key="check-email"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full max-w-sm mx-auto text-center"
    >
      <LockBadge unlocked={unlocked} />

      <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-2 tracking-tight">
        {unlocked ? "You're verified!" : "Enter verification code"}
      </h2>
      <p className="text-sm text-muted-foreground font-medium mb-7">
        {unlocked ? (
          "Setting up your account..."
        ) : (
          <>
            We sent a 6-digit code to <strong className="text-foreground break-all">{email}</strong>
          </>
        )}
      </p>

      <div className="mb-5">
        <OtpInput
          digits={digits}
          onChange={(d) => {
            setDigits(d);
            setError("");
          }}
          onComplete={verify}
          disabled={isVerifying || unlocked}
          status={unlocked ? "success" : error ? "error" : "idle"}
          shakeKey={shakeKey}
        />
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.p key="err" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mb-4 text-sm font-semibold text-red-600 dark:text-red-400">
            {error}
          </motion.p>
        )}
        {info && !error && (
          <motion.p key="info" role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mb-4 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            {info}
          </motion.p>
        )}
      </AnimatePresence>

      <Button
        type="button"
        onClick={() => verify(code)}
        disabled={code.length !== OTP_LENGTH || isVerifying || unlocked}
        className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/25"
      >
        {isVerifying || unlocked ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify email"}
      </Button>

      <p className="mt-5 text-sm text-muted-foreground font-medium">
        Didn&apos;t get it?{" "}
        {cooldown > 0 ? (
          <span>Resend in {cooldown}s</span>
        ) : (
          <button type="button" onClick={resend} className="font-bold text-blue-600 hover:underline">
            Resend code
          </button>
        )}
      </p>
      <button type="button" onClick={onBackToLogin} className="mt-3 text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline">
        Use a different account
      </button>
    </motion.div>
  );
};
