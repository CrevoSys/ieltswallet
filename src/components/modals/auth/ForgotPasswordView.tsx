"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2, ChevronLeft, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { inputClass } from "./LoginForm";
import { LockBadge, RESEND_COOLDOWN_S } from "./CheckEmailView";
import { OtpInput, OTP_LENGTH, emptyOtp } from "./OtpInput";

interface ForgotPasswordViewProps {
  initialEmail: string;
  /** From the email's reset button: the code is filled in and checked straight away. */
  initialCode?: string;
  /** Password was reset; the parent signs the user in with it. */
  onReset: (email: string, password: string) => Promise<void> | void;
  onBackToLogin: () => void;
}

type Step = "email" | "code" | "password";

const post = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
};

const slide = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -30 },
};

export const ForgotPasswordView = ({ initialEmail, initialCode, onReset, onBackToLogin }: ForgotPasswordViewProps) => {
  const fromLink = !!initialCode && /^\d{6}$/.test(initialCode);
  const [step, setStep] = useState<Step>(fromLink ? "code" : "email");
  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(() => (fromLink ? initialCode!.split("") : emptyOtp()));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const code = digits.join("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const clearMessages = () => {
    setError("");
    setInfo("");
  };

  // Step 1: email the code.
  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsLoading(true);
    clearMessages();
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

  // Step 2: check the code (without using it up) before asking for a new password.
  const verifyCode = async (value = code) => {
    if (value.length !== OTP_LENGTH || isLoading) return;
    setIsLoading(true);
    clearMessages();
    try {
      const { ok, data } = await post("/api/password/reset", { email, code: value, checkOnly: true });
      if (!ok) {
        setError(data.message || "Could not verify the code.");
        setDigits(emptyOtp());
        setShakeKey((k) => k + 1);
        return;
      }
      setStep("password");
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Coming from the email button: the code is already there, so check it right away.
  const autoChecked = useRef(false);
  useEffect(() => {
    if (fromLink && !autoChecked.current) {
      autoChecked.current = true;
      verifyCode(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  // Step 3: set the new password (the server checks the code again and uses it up).
  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (password.length < 8 || password.length > 72) return setError("Password must be 8 to 72 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setIsLoading(true);
    try {
      const { ok, data } = await post("/api/password/reset", { email, code, newPassword: password });
      if (!ok) {
        // The code ran out while choosing a password: go back and get a new one.
        if (/code/i.test(data.message || "")) {
          setDigits(emptyOtp());
          setStep("code");
        }
        setError(data.message || "Could not reset the password.");
        return;
      }
      setDone(true);
      // Let the success state show before signing in.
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

  const primaryButton = "w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/25";

  return (
    <div className="w-full max-w-sm mx-auto">
      <AnimatePresence mode="wait" initial={false}>
        {step === "email" && (
          <motion.form key="email" onSubmit={sendCode} {...slide} transition={{ duration: 0.25 }} className="space-y-5">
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
            <Button type="submit" disabled={!email || isLoading} className={primaryButton}>
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send reset code"}
            </Button>
          </motion.form>
        )}

        {step === "code" && (
          <motion.div key="code" {...slide} transition={{ duration: 0.25 }} className="text-center">
            <LockBadge unlocked={false} />
            <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-2 tracking-tight">Enter reset code</h2>
            <p className="text-sm text-muted-foreground font-medium mb-6">
              We sent a 6-digit code to <strong className="text-foreground break-all">{email}</strong>
            </p>

            <OtpInput
              digits={digits}
              onChange={(d) => {
                setDigits(d);
                clearMessages();
              }}
              onComplete={verifyCode}
              disabled={isLoading}
              status={error ? "error" : "idle"}
              shakeKey={shakeKey}
            />

            <div className="mt-4 min-h-5">{messages}</div>

            <Button type="button" onClick={() => verifyCode()} disabled={code.length !== OTP_LENGTH || isLoading} className={`mt-3 ${primaryButton}`}>
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify code"}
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
            <button
              type="button"
              onClick={() => {
                clearMessages();
                setStep("email");
              }}
              className="mt-3 text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline"
            >
              Use a different email
            </button>
          </motion.div>
        )}

        {step === "password" && (
          <motion.form key="password" onSubmit={resetPassword} {...slide} transition={{ duration: 0.25 }} className="text-center">
            <LockBadge unlocked />
            <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-2 tracking-tight">
              {done ? "Password updated!" : "Create a new password"}
            </h2>
            <p className="text-sm text-muted-foreground font-medium mb-6">
              {done ? (
                "Signing you in..."
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> Code verified for <strong className="text-foreground break-all">{email}</strong>
                </span>
              )}
            </p>

            <div className="space-y-3 text-left">
              <div className="space-y-1.5">
                <label htmlFor="new-password" className="text-sm font-semibold text-foreground">New password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                  <Input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    autoFocus
                    placeholder="At least 8 characters"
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
              </div>
              <div className="space-y-1.5">
                <label htmlFor="confirm-new-password" className="text-sm font-semibold text-foreground">Confirm new password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                  <Input
                    id="confirm-new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Type it again"
                    className={inputClass}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    disabled={done}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 min-h-5">{messages}</div>

            <Button type="submit" disabled={!password || !confirm || isLoading || done} className={`mt-3 ${primaryButton}`}>
              {isLoading || done ? <Loader2 className="w-5 h-5 animate-spin" /> : "Update password"}
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};
