"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Play, RotateCcw } from "lucide-react";

interface DashboardHeaderProps {
  userName: string;
  targetBand: number;
  currentBand: number;
  streakDays: number;
  examDate?: string;
  totalHours: number;
  hasUnfinishedTask?: boolean;
}

export function DashboardHeader({
  userName,
  targetBand,
  hasUnfinishedTask = true,
}: DashboardHeaderProps) {
  const firstName = userName.split(" ")[0];

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-900 dark:text-white">
          Welcome back, {firstName}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {hasUnfinishedTask
            ? "You have one unfinished Cambridge test waiting. "
            : "Pick a module to start today's practice. "}
          Your goal is Band {targetBand}.
        </p>
      </div>

      <Link
        href="/practice/cambridge"
        className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-primary hover:bg-primary/90 active:scale-[0.98] text-white text-sm font-semibold transition-all shrink-0"
      >
        {hasUnfinishedTask ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        {hasUnfinishedTask ? "Continue test" : "Start a Cambridge test"}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
