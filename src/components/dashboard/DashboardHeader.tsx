"use client";

import React from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Flame, 
  Target, 
  Calendar, 
  ArrowRight, 
  Clock, 
  Play,
  RotateCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
  currentBand,
  streakDays,
  examDate,
  totalHours,
  hasUnfinishedTask = true,
}: DashboardHeaderProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const daysOfWeek = ["M", "T", "W", "T", "F", "S", "S"];
  const currentDayIndex = (new Date().getDay() + 6) % 7;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-blue-100/80 dark:border-blue-900/40 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-purple-50/60 dark:from-[#131b2e] dark:via-[#16172e] dark:to-[#1a152e] p-5 sm:p-6 shadow-[0_2px_12px_-4px_rgba(53,114,198,0.06)]">
      {/* Decorative subtle ambient circles */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-primary/10 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
        {/* Left: Avatar & Greeting */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-primary text-white border-2 border-white dark:border-slate-800 flex items-center justify-center font-black text-2xl shrink-0 shadow-md shadow-primary/20">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="bg-white/90 dark:bg-slate-900/80 text-primary border-primary/20 font-bold text-[11px] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                <Sparkles className="w-3 h-3 text-primary" />
                IELTS Academic Candidate
              </Badge>
              {examDate && (
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  Target Exam: <strong className="text-slate-900 dark:text-slate-200">{examDate}</strong>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-primary">{userName}</span> 👋
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium max-w-xl leading-relaxed">
              {hasUnfinishedTask ? (
                <>
                  You have <strong className="text-slate-900 dark:text-slate-100 font-bold">1 unfinished Cambridge test</strong> waiting. Your overall pacing is heading steadily towards <strong className="text-primary font-bold">Band {targetBand}</strong>.
                </>
              ) : (
                <>
                  All daily targets are clear! Your overall practice is pacing towards <strong className="text-primary font-bold">Band {targetBand}</strong>. Pick a module to begin.
                </>
              )}
            </p>

            {/* Quick Metrics Chips Row */}
            <div className="flex items-center gap-2.5 pt-1 flex-wrap text-xs">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <Target className="w-3.5 h-3.5 text-primary" />
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">Goal:</span>
                <span className="font-bold text-slate-900 dark:text-white">Band {targetBand}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">
                  (Current: {currentBand})
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">Streak:</span>
                <span className="font-bold text-slate-900 dark:text-white">{streakDays} Days</span>
                <div className="flex gap-0.5 ml-1">
                  {daysOfWeek.map((day, idx) => (
                    <span
                      key={idx}
                      className={`w-3.5 h-3.5 rounded-full text-[8px] flex items-center justify-center font-bold ${
                        idx <= currentDayIndex && idx > currentDayIndex - streakDays
                          ? "bg-amber-500 text-white"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">Logged:</span>
                <span className="font-bold text-slate-900 dark:text-white">{totalHours} hrs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Primary Action Button */}
        <div className="self-start sm:self-center shrink-0">
          <Link href="/practice/cambridge">
            <Button className="h-11 px-5 rounded-xl font-bold bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-md shadow-primary/20 flex items-center gap-2 text-xs sm:text-sm transition-all duration-200 hover:scale-[1.02]">
              {hasUnfinishedTask ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  Continue Test
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Start Cambridge Test
                </>
              )}
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
