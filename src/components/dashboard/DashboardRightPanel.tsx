"use client";

import React from "react";
import Link from "next/link";
import { 
  Flame, 
  Mic2, 
  Calendar as CalendarIcon, 
  Clock, 
  ArrowRight, 
  ChevronRight,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface RightPanelProps {
  userName: string;
  targetBand: number;
  currentBand: number;
  streakDays: number;
  totalSpeakingSessions: number;
  totalMinutesSpoken: number;
  totalTestsTaken: number;
  upcomingMocks: Array<{
    id: string;
    title: string;
    date: string;
    time: string;
    countdownDays: number;
    type: string;
  }>;
}

export function DashboardRightPanel({
  userName,
  targetBand,
  currentBand,
  streakDays,
  totalSpeakingSessions,
  totalMinutesSpoken,
  totalTestsTaken,
  upcomingMocks,
}: RightPanelProps) {
  const readinessPercentage = Math.min(Math.round((currentBand / targetBand) * 100), 100);

  // October 2026 mini calendar calculation
  const daysInMonth = 31;
  const startDayOffset = 4; // Oct 2026 starts Thursday
  const activeEventDays = [6, 10, 15, 24];

  return (
    <aside className="w-full xl:w-80 shrink-0">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-1 gap-5">
        {/* 1. Student Target Profile & Circular Readiness Progress (like Encan.io) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Target Readiness
          </span>
          <Badge variant="outline" className="text-[11px] font-bold text-primary bg-primary/10 border-primary/20">
            {readinessPercentage}% Pacing
          </Badge>
        </div>

        {/* Circular Progress & Profile info (Encan.io signature avatar with ring) */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="relative w-24 h-24 flex items-center justify-center">
            {/* SVG circular progress ring */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="currentColor"
                strokeWidth="6"
                className="text-slate-100 dark:text-slate-800"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#readinessGrad)"
                strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - readinessPercentage / 100)}`}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="readinessGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1759F1" />
                  <stop offset="100%" stopColor="#8964CF" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                {currentBand}
              </span>
              <span className="text-[8px] font-bold text-slate-500 dark:text-slate-400 uppercase -mt-0.5">
                Current
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{userName}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Official Target: <strong className="text-slate-900 dark:text-slate-200">Band {targetBand}</strong>
            </p>
          </div>
        </div>

        {/* Key Metrics Mini Grid */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
          <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 font-semibold block">Streak</span>
            <span className="font-extrabold text-xs text-amber-500 flex items-center justify-center gap-1 mt-0.5">
              <Flame className="w-3 h-3 fill-amber-500" />
              {streakDays}d
            </span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 font-semibold block">Tests</span>
            <span className="font-extrabold text-xs text-slate-900 dark:text-white mt-0.5 block">
              {totalTestsTaken}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 font-semibold block">Speaking</span>
            <span className="font-extrabold text-xs text-primary mt-0.5 block">
              {totalSpeakingSessions}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Speaking Practice Hub Tracker */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Mic2 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">AI Speaking Tracker</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{totalMinutesSpoken} mins spoken with AI</p>
            </div>
          </div>
          <Badge className="bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800 text-[10px] font-bold">
            {totalSpeakingSessions} Mocks
          </Badge>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60">
            <span className="text-slate-500">Fluency & Coherence:</span>
            <span className="font-bold text-slate-900 dark:text-white">Band 7.0</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60">
            <span className="text-slate-500">Pronunciation & Rhythm:</span>
            <span className="font-bold text-slate-900 dark:text-white">Band 6.5</span>
          </div>
        </div>

        <Link href="/speaking-practice" className="block pt-0.5">
          <Button variant="outline" size="sm" className="w-full text-xs font-bold rounded-xl h-9 hover:bg-slate-100 dark:hover:bg-slate-800 justify-between">
            <span>Start Speaking Session</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {/* 3. Upcoming Milestones & Mini Calendar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)] space-y-3.5" id="upcoming-schedule">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
            <CalendarIcon className="w-4 h-4 text-primary" />
            Test Schedule
          </h4>
          <span className="text-[11px] text-slate-500 font-semibold">
            Oct 2026
          </span>
        </div>

        {/* Mini Calendar View */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-2">
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-500">
            <span>S</span>
            <span>M</span>
            <span>T</span>
            <span>W</span>
            <span>T</span>
            <span>F</span>
            <span>S</span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
            {Array.from({ length: startDayOffset }).map((_, i) => (
              <span key={`blank-${i}`} className="h-6" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const hasEvent = activeEventDays.includes(day);
              const isToday = day === 3;
              return (
                <div
                  key={day}
                  className={`h-6 rounded-md flex items-center justify-center font-medium ${
                    isToday
                      ? "bg-gradient-primary text-white font-bold shadow-xs"
                      : hasEvent
                      ? "bg-primary/15 text-primary font-bold"
                      : "text-slate-500"
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>
        </div>

        {/* Milestone Cards */}
        <div className="space-y-2">
          {upcomingMocks.slice(0, 2).map((item) => {
            const isOfficial = item.type === "official";
            return (
              <div
                key={item.id}
                className={`p-2.5 rounded-xl border text-xs space-y-1 transition-colors ${
                  isOfficial
                    ? "bg-primary/5 border-primary/30"
                    : "bg-slate-50 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800 hover:bg-slate-100/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white truncate max-w-[170px]">
                    {item.title}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                    {item.countdownDays}d left
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3 text-primary" />
                    {item.date}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-primary" />
                    {item.time}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <Link href="/mock-tests" className="block pt-0.5">
          <Button variant="ghost" size="sm" className="w-full text-xs font-bold text-primary hover:bg-slate-100 dark:hover:bg-slate-800 justify-between h-8">
            <span>View Full Mock Schedule</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>
      </div>
    </aside>
  );
}
