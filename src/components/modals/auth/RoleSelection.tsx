"use client";

import React from "react";
import { User, Building2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RoleSelectionProps {
  role: "Individual" | "Institute";
  setRole: (role: "Individual" | "Institute") => void;
  onBack: () => void;
  onNext: () => void;
  isLoading: boolean;
}

export const RoleSelection = ({
  role,
  setRole,
  onBack,
  onNext,
  isLoading,
}: RoleSelectionProps) => {
  return (
    <div className="w-full">
      <div className="mb-6 sm:mb-10">
        <button
          onClick={onBack}
          className="text-xs sm:text-sm font-bold text-blue-600 hover:underline mb-3 sm:mb-4 flex items-center"
        >
          ← Back to details
        </button>
        <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-1 sm:mb-2 tracking-tight">Select Role</h2>
        <p className="text-sm sm:text-base text-muted-foreground font-medium">Step 2 of 2: Workspace Type</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:gap-4">
        <button
          onClick={() => setRole("Individual")}
          className={cn(
            "p-4 sm:p-6 rounded-[24px] sm:rounded-[32px] border-2 transition-all text-left relative overflow-hidden group h-24 sm:h-32",
            role === "Individual"
              ? "bg-blue-500/10 border-blue-500 shadow-lg shadow-blue-500/10"
              : "bg-muted border-transparent hover:border-border"
          )}
        >
          <div className="relative z-10 flex items-center gap-4 sm:gap-6">
            <div className={cn(
              "w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg",
              role === "Individual" ? "bg-blue-500 text-white" : "bg-card text-muted-foreground/40"
            )}>
              <User className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="text-lg sm:text-xl font-bold text-foreground mb-0.5">Individual</h4>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium italic">Standard preparation.</p>
            </div>
          </div>
          {role === "Individual" && (
            <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2">
              <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
            </div>
          )}
        </button>

        <button
          onClick={() => setRole("Institute")}
          className={cn(
            "p-4 sm:p-6 rounded-[24px] sm:rounded-[32px] border-2 transition-all text-left relative overflow-hidden group h-24 sm:h-32",
            role === "Institute"
              ? "bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-500/10"
              : "bg-muted border-transparent hover:border-border"
          )}
        >
          <div className="relative z-10 flex items-center gap-4 sm:gap-6">
            <div className={cn(
              "w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg",
              role === "Institute" ? "bg-purple-500 text-white" : "bg-card text-muted-foreground/40"
            )}>
              <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="text-lg sm:text-xl font-bold text-foreground mb-0.5">Institute</h4>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium italic">Management/B2B.</p>
            </div>
          </div>
          {role === "Institute" && (
            <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2">
              <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
            </div>
          )}
        </button>
      </div>

      <Button
        onClick={onNext}
        className="w-full h-12 sm:h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:opacity-90 text-white font-bold text-base sm:text-lg mt-8 sm:mt-10 shadow-xl transition-all"
        disabled={isLoading}
      >
        {isLoading ? "Creating your account..." : "Create account"}
      </Button>
    </div>
  );
};
