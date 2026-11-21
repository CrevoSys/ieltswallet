"use client";

import React, { useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { getProfile, clearProfileCache } from "@/lib/profile-client";
import { KeyRound, Lock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ChangePasswordCard = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  // true until the profile says otherwise, so a password account never loses the current-password field.
  const [hasPassword, setHasPassword] = useState(true);
  const email = useSession().data?.user?.email;

  useEffect(() => {
    if (!email) return;
    let active = true;
    getProfile(email).then((data) => {
      if (active && data) setHasPassword(data.hasPassword !== false);
    });
    return () => {
      active = false;
    };
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8 || newPassword.length > 72) {
      setStatus({ ok: false, message: "New password must be 8 to 72 characters" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ ok: false, message: "New passwords do not match" });
      return;
    }
    setIsLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      setStatus({
        ok: res.ok,
        message: res.ok
          ? `${data.message || "Password updated"}. Other devices have been signed out.`
          : data.message || "Could not update password",
      });
      if (res.ok && email) {
        // The change revokes all sessions, this one included; sign straight back in with the new password.
        await signIn("credentials", { email, password: newPassword, redirect: false });
      }
      if (res.ok) {
        clearProfileCache();
        setHasPassword(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setStatus({ ok: false, message: "An error occurred. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const fieldClass = "h-11 rounded-xl border border-border bg-muted/30 focus-visible:border-blue-500 font-medium";

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-[2rem] border border-border/50 p-6 space-y-5">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
          <KeyRound className="w-6 h-6" />
        </div>
        <div>
          <p className="font-bold text-lg">{hasPassword ? "Change Password" : "Set Password"}</p>
          <p className="text-sm text-muted-foreground">
            {hasPassword
              ? "Update the password you use to sign in with email."
              : "You signed in with Google or Facebook. Set a password to also sign in with your email."}
          </p>
        </div>
      </div>

      {status && (
        <div
          role={status.ok ? "status" : "alert"}
          className={
            status.ok
              ? "p-3 rounded-xl text-sm font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "p-3 rounded-xl text-sm font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
          }
        >
          {status.message}
        </div>
      )}

      <div className={hasPassword ? "grid gap-4 sm:grid-cols-3" : "grid gap-4 sm:grid-cols-2"}>
        {hasPassword && (
          <div className="space-y-1.5">
            <label htmlFor="current-password" className="text-sm font-semibold">Current password</label>
            <Input id="current-password" type="password" autoComplete="current-password" required className={fieldClass}
              value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="new-password" className="text-sm font-semibold">New password</label>
          <Input id="new-password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} className={fieldClass}
            value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="confirm-password" className="text-sm font-semibold">Confirm new password</label>
          <Input id="confirm-password" type="password" autoComplete="new-password" required className={fieldClass}
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading} className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 h-11">
          {isLoading ? "Saving..." : hasPassword ? "Update Password" : "Set Password"}
        </Button>
      </div>
    </form>
  );
};

export const SecurityTab = () => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-foreground tracking-tight">Privacy & Security</h2>
        <p className="text-muted-foreground">Control your data privacy and account security settings.</p>
      </div>

      <div className="space-y-6">
        <ChangePasswordCard />

        <div className="bg-card rounded-[2rem] border border-border/50 p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-lg">Two-Factor Authentication</p>
              <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
            </div>
          </div>
          <Button variant="outline" className="rounded-xl border-border font-bold text-xs uppercase px-4 h-10">
            Enable
          </Button>
        </div>

        <div className="bg-card rounded-[2rem] border border-border/50 p-6 flex items-center justify-between opacity-60">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-lg">Marketing Cookies</p>
              <p className="text-sm text-muted-foreground">Allow us to improve your experience based on usage</p>
            </div>
          </div>
          <div className="relative inline-flex h-6 w-11 shrink-0 cursor-not-allowed rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out bg-muted">
            <span className="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out" />
          </div>
        </div>
      </div>
    </div>
  );
};
