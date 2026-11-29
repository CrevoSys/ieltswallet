"use client";

import React from "react";
import Link from "next/link";
import { Flame, Mic2, Calendar as CalendarIcon, Clock, ArrowRight, ChevronRight, Check } from "lucide-react";
import { dashCard } from "./card";
import { getMonthEvents, isoDay, KIND_META } from "@/lib/ielts/calendar-events";

interface RightPanelProps {
  userName: string;
  targetBand: number;
  currentBand: number;
  streakDays: number;
  totalSpeakingSessions: number;
  totalMinutesSpoken: number;
  totalTestsTaken: number;
  examDate?: string | null;
}

export function DashboardRightPanel({
  userName,
  targetBand,
  currentBand,
  streakDays,
  totalSpeakingSessions,
  totalMinutesSpoken,
  totalTestsTaken,
  examDate,
}: RightPanelProps) {
  const week = ["M", "T", "W", "T", "F", "S", "S"];
  const todayIdx = (new Date().getDay() + 6) % 7;
  const readinessPercentage = Math.min(Math.round((currentBand / targetBand) * 100), 100);

  // Mini calendar for the current month
  const now = new Date();
  const monthLabel = now.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const startDayOffset = new Date(now.getFullYear(), now.getMonth(), 1).getDay(); // 0 = Sunday
  const today = now.getDate();
  const todayIso = isoDay(now.getFullYear(), now.getMonth(), today);
  const monthEvents = getMonthEvents(now.getFullYear(), now.getMonth(), examDate);
  // One dot per event kind on each day (IELTS slots are shown in the full calendar only, to keep this light).
  const dayKinds = (day: number) => [
    ...new Set(monthEvents.filter((e) => e.date === isoDay(now.getFullYear(), now.getMonth(), day) && e.kind !== "ielts").map((e) => e.kind)),
  ];
  const myUpcoming = monthEvents.filter((e) => e.kind !== "ielts" && e.date >= todayIso).slice(0, 3);
  const daysUntil = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00`) - Date.parse(`${todayIso}T00:00:00`)) / 86_400_000);

  const ring = 2 * Math.PI * 26;

  return (
    <aside className="w-full xl:w-80 shrink-0 xl:flex xl:flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:flex xl:flex-col xl:flex-1 gap-4">
        {/* Profile, readiness and streak */}
        <div className={`${dashCard} p-5 space-y-5`}>
          <div className="flex items-center gap-3.5">
            <div className="relative w-16 h-16 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60" aria-hidden>
                <circle cx="30" cy="30" r="26" strokeWidth="4" fill="none" className="stroke-slate-100 dark:stroke-white/[0.08]" />
                <circle
                  cx="30" cy="30" r="26" strokeWidth="4" fill="none" strokeLinecap="round"
                  className="stroke-primary transition-all duration-700"
                  strokeDasharray={ring}
                  strokeDashoffset={ring * (1 - readinessPercentage / 100)}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-base font-semibold text-slate-900 dark:text-white tabular-nums">
                {currentBand || "—"}
              </span>
            </div>
            <div className="min-w-0">
              <h4 className="font-semibold text-slate-900 dark:text-white truncate">{userName}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {readinessPercentage}% of the way to Band {targetBand}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] p-4 space-y-3">
            <div className="flex items-baseline gap-1.5">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 self-center" />
              <span className="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{streakDays}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400">day streak</span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {week.map((d, i) => {
                const done = i <= todayIdx && i > todayIdx - streakDays;
                const isToday = i === todayIdx;
                return (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">{d}</span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        isToday && done
                          ? "bg-primary text-white"
                          : isToday
                          ? "border-2 border-primary"
                          : done
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "border border-dashed border-slate-200 dark:border-white/[0.1]"
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-100 dark:divide-white/[0.06] text-center">
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">{totalTestsTaken}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Tests taken</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">{totalSpeakingSessions}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Speaking sessions</div>
            </div>
          </div>
        </div>

        {/* Speaking */}
        <Link
          href="/speaking-practice"
          className={`${dashCard} p-5 flex items-center gap-3.5 group hover:-translate-y-0.5 hover:shadow-md transition-all`}
        >
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Mic2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">AI speaking practice</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">{totalMinutesSpoken} min spoken so far</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
        </Link>

        {/* Schedule */}
        <div className={`${dashCard} p-5 flex flex-col gap-4 xl:flex-1`} id="upcoming-schedule">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-900 dark:text-white">Test schedule</h4>
            <span className="text-xs text-slate-500">{monthLabel}</span>
          </div>

          <div className="space-y-1.5">
            <div className="grid grid-cols-7 text-center text-[10px] text-slate-400">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
              {Array.from({ length: startDayOffset }).map((_, i) => (
                <span key={`blank-${i}`} className="h-8" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const kinds = dayKinds(day);
                const hasEvent = kinds.length > 0;
                const isToday = day === today;
                return (
                  <div key={day} className="h-8 flex items-center justify-center">
                    <span
                      className={`relative w-8 h-8 rounded-full flex items-center justify-center tabular-nums ${
                        isToday
                          ? "bg-primary text-white font-semibold"
                          : hasEvent
                          ? "text-primary font-semibold"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {day}
                      {hasEvent && !isToday && (
                        <span className="absolute bottom-0.5 flex gap-0.5">
                          {kinds.map((k) => <span key={k} className={`w-1 h-1 rounded-full ${KIND_META[k].dot}`} />)}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex-1 space-y-2 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
            {myUpcoming.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center pt-3">No tests scheduled yet.</p>
            )}
            {myUpcoming.map((item) => (
              <div key={item.id} className="flex items-center gap-3 pt-3">
                <div className={`w-1 self-stretch rounded-full ${KIND_META[item.kind].dot}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{item.title}</div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1"><CalendarIcon className="w-3 h-3" />{new Date(`${item.date}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                  </div>
                </div>
                <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {daysUntil(item.date) === 0 ? "Today" : `${daysUntil(item.date)}d`}
                </span>
              </div>
            ))}
          </div>

          <Link
            href="/dashboard/calendar"
            className="flex items-center justify-between h-10 px-3 -mx-1 rounded-xl text-sm font-medium text-primary hover:bg-primary/[0.06] transition-colors"
          >
            Open full calendar
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
