"use client";

import React, { useEffect, useRef } from "react";
import { motion, useAnimate } from "framer-motion";
import { cn } from "@/lib/utils";

export const OTP_LENGTH = 6;
export const emptyOtp = () => Array<string>(OTP_LENGTH).fill("");

interface OtpInputProps {
  digits: string[];
  onChange: (digits: string[]) => void;
  /** Fired when the last box is filled (typing or paste). */
  onComplete?: (code: string) => void;
  disabled?: boolean;
  status?: "idle" | "error" | "success";
  /** Change this number to shake the boxes (e.g. after a wrong code). */
  shakeKey?: number;
}

/** Six single-digit boxes: auto-advance, backspace/arrow navigation and whole-code paste. */
export const OtpInput = ({ digits, onChange, onComplete, disabled, status = "idle", shakeKey = 0 }: OtpInputProps) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [scope, animate] = useAnimate();

  useEffect(() => {
    if (!shakeKey) return;
    animate(scope.current, { x: [0, -10, 10, -6, 6, 0] }, { duration: 0.4 });
    inputs.current[0]?.focus();
  }, [shakeKey, animate, scope]);

  // Fill from index i onward (handles typing one digit and pasting the whole code).
  const fillFrom = (i: number, raw: string) => {
    const chars = raw.replace(/\D/g, "").slice(0, OTP_LENGTH - i).split("");
    if (!chars.length) return;
    const next = [...digits];
    chars.forEach((c, k) => (next[i + k] = c));
    onChange(next);
    inputs.current[Math.min(i + chars.length, OTP_LENGTH - 1)]?.focus();
    const joined = next.join("");
    if (joined.length === OTP_LENGTH) onComplete?.(joined);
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
      onChange(next);
    } else if (e.key === "ArrowLeft" && i > 0) {
      inputs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) {
      inputs.current[i + 1]?.focus();
    }
  };

  return (
    <div
      ref={scope}
      className="flex justify-center gap-2 sm:gap-2.5"
      onPaste={(e) => {
        e.preventDefault();
        fillFrom(0, e.clipboardData.getData("text"));
      }}
    >
      {digits.map((d, i) => (
        <motion.input
          key={i}
          ref={(el) => {
            inputs.current[i] = el;
          }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.05 }}
          aria-label={`Digit ${i + 1} of ${OTP_LENGTH}`}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={i === 0}
          maxLength={OTP_LENGTH}
          disabled={disabled}
          value={d}
          onChange={(e) => fillFrom(i, e.target.value.slice(-OTP_LENGTH))}
          onKeyDown={(e) => onKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          className={cn(
            "w-11 h-14 sm:w-12 sm:h-16 rounded-xl border-2 bg-muted/30 text-center text-2xl font-black text-foreground outline-none transition-all",
            "focus:border-blue-500 focus:bg-background focus:ring-4 focus:ring-blue-500/10",
            status === "success" ? "border-emerald-500 bg-emerald-500/5" : status === "error" ? "border-red-400" : d ? "border-blue-500/60" : "border-border"
          )}
        />
      ))}
    </div>
  );
};
