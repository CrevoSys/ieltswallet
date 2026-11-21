"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useAnimate } from "framer-motion";
import { Lock, LockOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LENGTH = 6;
const RESEND_COOLDOWN_S = 60;

interface CheckEmailViewProps {
  email: string;
  /** Called once the code is accepted; the parent signs the user in. */
  onVerified: () => Promise<void> | void;
  onBackToLogin: () => void;
}

/** Lock badge with soft pulsing rings; swaps to an open lock when verified. */
const LockBadge = ({ unlocked }: { unlocked: boolean }) => (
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

export const CheckEmailView = ({ email, onVerified, onBackToLogin }: CheckEmailViewProps) => {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [isVerifying, setIsVerifying] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_S);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [boxesRef, animate] = useAnimate();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const code = digits.join("");

  const verify = async (value: string) => {
    if (value.length !== LENGTH || isVerifying || unlocked) return;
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
      animate(boxesRef.current, { x: [0, -10, 10, -6, 6, 0] }, { duration: 0.4 });
      setDigits(Array(LENGTH).fill(""));
      inputs.current[0]?.focus();
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Fill from index i onward (handles typing one digit and pasting the whole code).
  const fillFrom = (i: number, raw: string) => {
    const chars = raw.replace(/\D/g, "").slice(0, LENGTH - i).split("");
    if (!chars.length) return;
    const next = [...digits];
    chars.forEach((c, k) => (next[i + k] = c));
    setDigits(next);
    setError("");
    inputs.current[Math.min(i + chars.length, LENGTH - 1)]?.focus();
    const joined = next.join("");
    if (joined.length === LENGTH) verify(joined);
  };

  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[i]) {
        next[i] = "";
      } else if (i > 0) {
        next[i - 1] = "";
        inputs.current[i - 1]?.focus();
      }
      setDigits(next);
    } else if (e.key === "ArrowLeft" && i > 0) {
      inputs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < LENGTH - 1) {
      inputs.current[i + 1]?.focus();
    } else if (e.key === "Enter") {
      verify(code);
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
        setDigits(Array(LENGTH).fill(""));
        inputs.current[0]?.focus();
        setInfo("New code sent. Check your inbox and spam folder.");
      } else {
        setError(data.message || "Could not send a new code.");
      }
    } catch {
      setError("Could not send a new code. Please try again.");
    }
  };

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

      <div ref={boxesRef} className="flex justify-center gap-2 sm:gap-2.5 mb-5" onPaste={(e) => {
        e.preventDefault();
        fillFrom(0, e.clipboardData.getData("text"));
      }}>
        {digits.map((d, i) => (
          <motion.input
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
            aria-label={`Digit ${i + 1} of ${LENGTH}`}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            autoFocus={i === 0}
            maxLength={LENGTH}
            disabled={isVerifying || unlocked}
            value={d}
            onChange={(e) => fillFrom(i, e.target.value.slice(-LENGTH))}
            onKeyDown={(e) => onKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            className={cn(
              "w-11 h-14 sm:w-12 sm:h-16 rounded-xl border-2 bg-muted/30 text-center text-2xl font-black text-foreground outline-none transition-all",
              "focus:border-blue-500 focus:bg-background focus:ring-4 focus:ring-blue-500/10",
              unlocked ? "border-emerald-500 bg-emerald-500/5" : error ? "border-red-400" : d ? "border-blue-500/60" : "border-border"
            )}
          />
        ))}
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
        disabled={code.length !== LENGTH || isVerifying || unlocked}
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
