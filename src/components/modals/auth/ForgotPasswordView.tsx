"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2, ChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { inputClass } from "./LoginForm";
import { LockBadge, RESEND_COOLDOWN_S } from "./CheckEmailView";
import { OtpInput, OTP_LENGTH, emptyOtp } from "./OtpInput";

interface ForgotPasswordViewProps {
  initialEmail: string;
  /** Password was reset; the parent signs the user in with it. */
  onReset: (email: string, password: string) => Promise<void> | void;
  onBackToLogin: () => void;
}

const post = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
};

export const ForgotPasswordView = ({ initialEmail, onReset, onBackToLogin }: ForgotPasswordViewProps) => {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(emptyOtp);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsLoading(true);
    setError("");
    setInfo("");
    try {
      const { ok, data } = await post("/api/password/forgot", { email });
      if (!ok) {
        setError(data.message || "Could not send the code.");
        return;
      }
      setDigits(emptyOtp());
      setCooldown(RESEND_COOLDOWN_S);
      if (step === "code") setInfo("New code sent. Check your inbox and spam folder.");
      setStep("code");
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (password.length < 8 || password.length > 72) return setError("New password must be 8 to 72 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setIsLoading(true);
    try {
      const { ok, data } = await post("/api/password/reset", { email, code: digits.join(""), newPassword: password });
      if (!ok) {
        setError(data.message || "Could not reset the password.");
        if (/code/i.test(data.message || "")) {
          setDigits(emptyOtp());
          setShakeKey((k) => k + 1);
        }
        return;
      }
      setDone(true);
      // Let the unlock animation play before signing in.
      await new Promise((r) => setTimeout(r, 900));
      await onReset(data.email || email, password);
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const messages = (
    <AnimatePresence mode="wait">
      {error && (
        <motion.p key="err" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="text-sm font-semibold text-red-600 dark:text-red-400">
          {error}
        </motion.p>
      )}
      {info && !error && (
        <motion.p key="info" role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          {info}
        </motion.p>
      )}
    </AnimatePresence>
  );

  return (
    <div className="w-full max-w-sm mx-auto">
      <AnimatePresence mode="wait" initial={false}>
        {step === "email" ? (
          <motion.form
            key="email"
            onSubmit={sendCode}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            <button type="button" onClick={onBackToLogin} className="inline-flex items-center text-sm font-bold text-blue-600 hover:underline">
              <ChevronLeft className="w-4 h-4" /> Back to log in
            </button>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-1.5 tracking-tight">Forgot your password?</h2>
              <p className="text-sm text-muted-foreground font-medium">
                Enter your account email and we&apos;ll send you a 6-digit code to reset it.
              </p>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="forgot-email" className="text-sm font-semibold text-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                <Input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  placeholder="name@example.com"
                  className={inputClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            {messages}
            <Button
              type="submit"
              disabled={!email || isLoading}
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/25"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send reset code"}
            </Button>
          </motion.form>
        ) : (
          <motion.form
            key="code"
            onSubmit={reset}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.25 }}
            className="text-center"
          >
            <LockBadge unlocked={done} />
            <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-2 tracking-tight">
              {done ? "Password updated!" : "Reset your password"}
            </h2>
            <p className="text-sm text-muted-foreground font-medium mb-6">
              {done ? (
                "Signing you in..."
              ) : (
                <>
                  Enter the code we sent to <strong className="text-foreground break-all">{email}</strong> and choose a
                  new password.
                </>
              )}
            </p>

            <OtpInput
              digits={digits}
              onChange={(d) => {
                setDigits(d);
                setError("");
              }}
              disabled={isLoading || done}
              status={done ? "success" : error && /code/i.test(error) ? "error" : "idle"}
              shakeKey={shakeKey}
            />

            <div className="mt-5 space-y-3 text-left">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                <Input
                  type={showPassword ? "text" : "password"}
                  aria-label="New password"
                  autoComplete="new-password"
                  placeholder="New password (8+ characters)"
                  className={`${inputClass} pr-11`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={done}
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
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                <Input
                  type={showPassword ? "text" : "password"}
                  aria-label="Confirm new password"
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  className={inputClass}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  disabled={done}
                />
              </div>
            </div>

            <div className="mt-4 min-h-5">{messages}</div>

            <Button
              type="submit"
              disabled={digits.join("").length !== OTP_LENGTH || !password || !confirm || isLoading || done}
              className="mt-3 w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/25"
            >
              {isLoading || done ? <Loader2 className="w-5 h-5 animate-spin" /> : "Reset password"}
            </Button>

            <p className="mt-5 text-sm text-muted-foreground font-medium">
              Didn&apos;t get it?{" "}
              {cooldown > 0 ? (
                <span>Resend in {cooldown}s</span>
              ) : (
                <button type="button" onClick={() => sendCode()} className="font-bold text-blue-600 hover:underline">
                  Resend code
                </button>
              )}
            </p>
            <button type="button" onClick={() => setStep("email")} className="mt-3 text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline">
              Use a different email
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};
