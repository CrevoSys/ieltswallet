"use client";

import React from "react";
import { Lock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export const SecurityTab = () => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-foreground tracking-tight">Privacy & Security</h2>
        <p className="text-muted-foreground">Control your data privacy and account security settings.</p>
      </div>

      <div className="space-y-6">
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
