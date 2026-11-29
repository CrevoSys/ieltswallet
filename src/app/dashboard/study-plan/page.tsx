"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Headphones, BookOpen, PenTool, Mic2, Award, Check, ArrowRight, Download, RefreshCw, AlertCircle, Clock, Loader2,
} from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { dashCard } from "@/components/dashboard/card";
import type { StoredPlanDay } from "@/lib/ielts/study-plan";
import { downloadStudyPlanPdf } from "@/lib/ielts/study-plan-pdf";

interface StudyPlan {
  startDate: string;
  duration: string | null;
  days: StoredPlanDay[];
  completed: string[];
  weekNotes?: string[];
}
interface PlanResponse {
  user: { name: string; email: string; plan: string; targetBand: number; examDate: string | null; studyDuration: string | null };
  studyPlan: StudyPlan | null;
}
type Status = "done" | "missed" | "today" | "upcoming";

const MODULE_STYLE: Record<StoredPlanDay["module"], { icon: React.ElementType; cls: string }> = {
  listening: { icon: Headphones, cls: "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400" },
  reading: { icon: BookOpen, cls: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400" },
  writing: { icon: PenTool, cls: "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400" },
  speaking: { icon: Mic2, cls: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400" },
  mock: { icon: Award, cls: "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400" },
};

const DOT: Record<Status, string> = {
  done: "bg-emerald-500",
  missed: "bg-rose-500",
  today: "bg-primary",
  upcoming: "bg-slate-200 dark:bg-white/15",
};

// Plan dates are calendar days ("YYYY-MM-DD"); format in UTC so labels never shift by timezone.
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
const localToday = () => new Date().toLocaleDateString("en-CA"); // en-CA gives YYYY-MM-DD

export default function StudyPlanPage() {
  const [data, setData] = useState<PlanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null); // date being saved, or "create"
  const [error, setError] = useState("");
  const [week, setWeek] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const today = localToday();

  const load = () =>
    fetch("/api/user/study-plan")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError("Could not load your study plan"))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const plan = data?.studyPlan ?? null;
  const completed = useMemo(() => new Set(plan?.completed ?? []), [plan]);
  const status = (d: StoredPlanDay): Status =>
    completed.has(d.date) ? "done" : d.date < today ? "missed" : d.date === today ? "today" : "upcoming";

  const weeks = useMemo(() => {
    const w: StoredPlanDay[][] = [];
    for (const d of plan?.days ?? []) (w[d.week - 1] ??= []).push(d);
    return w;
  }, [plan]);

  const todayDay = plan?.days.find((d) => d.date === today);
  const currentWeek = todayDay?.week ?? (plan && today > plan.days.at(-1)!.date ? weeks.length : 1);
  const shownWeek = week ?? currentWeek;
  const missedDays = plan?.days.filter((d) => status(d) === "missed") ?? [];
  const total = plan?.days.length ?? 0;
  const pct = total ? Math.round((completed.size / total) * 100) : 0;
  const daysLeft = plan?.days.filter((d) => d.date >= today).length ?? 0;

  async function createPlan() {
    if (plan && !confirm("Create a new plan from today? Your current plan and its progress will be replaced.")) return;
    setBusy("create");
    setError("");
    try {
      const res = await fetch("/api/user/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ today }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setData((d) => (d ? { ...d, studyPlan: json.studyPlan } : d));
      setWeek(null);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Could not create your plan");
    } finally {
      setBusy(null);
    }
  }

  async function toggle(date: string, done: boolean) {
    const apply = (on: boolean) =>
      setData((d) =>
        d?.studyPlan
          ? {
              ...d,
              studyPlan: {
                ...d.studyPlan,
                completed: on ? [...d.studyPlan.completed, date] : d.studyPlan.completed.filter((c) => c !== date),
              },
            }
          : d
      );
    setBusy(date);
    setError("");
    apply(done); // optimistic; reverted below on failure
    try {
      const res = await fetch("/api/user/study-plan", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, done, today }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message);
    } catch (e) {
      apply(!done);
      setError(e instanceof Error && e.message ? e.message : "Could not save. Try again.");
    } finally {
      setBusy(null);
    }
  }

  const user = data?.user;
  const targetBand = user?.targetBand ?? 7.5;

  const actionBtn = (d: StoredPlanDay, size: "sm" | "lg" = "sm") => {
    const s = status(d);
    const h = size === "lg" ? "h-11 px-5 text-sm" : "h-8 px-3 text-xs";
    if (s === "upcoming") return <span className="text-xs text-slate-400">Upcoming</span>;
    if (s === "done")
      return (
        <button
          onClick={() => toggle(d.date, false)}
          disabled={busy === d.date}
          className={`${h} inline-flex items-center gap-1.5 rounded-lg font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 hover:bg-emerald-100 disabled:opacity-60`}
          title="Mark as not done"
        >
          <Check className="w-4 h-4" /> Completed
        </button>
      );
    return (
      <button
        onClick={() => toggle(d.date, true)}
        disabled={busy === d.date}
        className={`${h} inline-flex items-center gap-1.5 rounded-lg font-semibold text-white disabled:opacity-60 ${
          s === "missed" ? "bg-rose-600 hover:bg-rose-700" : "bg-primary hover:bg-primary/90"
        }`}
      >
        {busy === d.date ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
        {s === "missed" ? "Complete now" : "Mark complete"}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] dark:bg-background text-slate-900 dark:text-slate-100 flex antialiased">
      <DashboardSidebar
        userName={user?.name ?? "IELTS Candidate"}
        userEmail={user?.email}
        plan={user?.plan}
        examDate={user?.examDate}
        targetBand={targetBand}
        onExamDateChange={() => { setWeek(null); load(); }} // the sidebar already refit the plan to the new date
        isOpenMobile={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <DashboardTopBar onOpenMobileSidebar={() => setMobileOpen(true)} targetBand={targetBand} userName={user?.name} />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-2 pb-10">
          <div className="max-w-[1200px] mx-auto space-y-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
              <div>
                <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">Study Plan</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {plan
                    ? `${plan.duration ?? "1 month"} · ${fmt(plan.startDate, { month: "short", day: "numeric", year: "numeric" })} – ${fmt(plan.days.at(-1)!.date, { month: "short", day: "numeric", year: "numeric" })} · Target band ${targetBand}`
                    : "A day-by-day plan built from your scores and your chosen study duration."}
                </p>
              </div>
              {plan && (
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadStudyPlanPdf({ days: plan.days, completed: plan.completed, today, targetBand, duration: plan.duration, examDate: user?.examDate, userName: user?.name })}
                    className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-card border border-slate-200/70 dark:border-white/[0.06] text-sm font-semibold hover:bg-muted"
                  >
                    <Download className="w-4 h-4" /> PDF
                  </button>
                  <button
                    onClick={createPlan}
                    disabled={busy === "create"}
                    className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-card border border-slate-200/70 dark:border-white/[0.06] text-sm font-semibold hover:bg-muted disabled:opacity-60"
                  >
                    <RefreshCw className={`w-4 h-4 ${busy === "create" ? "animate-spin" : ""}`} /> New plan
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            {loading ? (
              <div className={`${dashCard} p-10 flex justify-center`}>
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : !plan ? (
              <div className={`${dashCard} p-8 sm:p-10 text-center space-y-3`}>
                <h2 className="text-lg font-semibold">You don&apos;t have a study plan yet</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  We&apos;ll build a {user?.studyDuration ?? "1 month"} plan starting today. Every day links to an exact Cambridge
                  book and test, with your weakest skills getting the most time.
                </p>
                <button
                  onClick={createPlan}
                  disabled={busy === "create" || !data}
                  className="h-11 px-6 inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {busy === "create" && <Loader2 className="w-4 h-4 animate-spin" />} Create my plan
                </button>
              </div>
            ) : (
              <>
                {/* Progress */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className={`${dashCard} p-4 col-span-2 lg:col-span-1`}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Progress</div>
                    <div className="text-2xl font-semibold mt-1">{pct}%</div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-[width] duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className={`${dashCard} p-4`}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Completed</div>
                    <div className="text-2xl font-semibold mt-1 text-emerald-600">{completed.size}<span className="text-sm text-slate-400 font-medium"> / {total}</span></div>
                  </div>
                  <div className={`${dashCard} p-4`}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Missed</div>
                    <div className={`text-2xl font-semibold mt-1 ${missedDays.length ? "text-rose-600" : ""}`}>{missedDays.length}</div>
                  </div>
                  <div className={`${dashCard} p-4`}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Days left</div>
                    <div className="text-2xl font-semibold mt-1">{daysLeft}</div>
                  </div>
                </div>

                {/* Today */}
                {todayDay ? (
                  <div className={`${dashCard} p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-4 border-primary/30`}>
                    <TaskIcon d={todayDay} size="lg" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-primary">Today · {fmt(today, { weekday: "long", month: "short", day: "numeric" })}</div>
                      <div className="text-lg font-semibold truncate">{todayDay.title}</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">{todayDay.detail} · {todayDay.minutes} min</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={todayDay.href} className="h-11 px-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/10 text-sm font-semibold hover:bg-muted">
                        Start <ArrowRight className="w-4 h-4" />
                      </Link>
                      {actionBtn(todayDay, "lg")}
                    </div>
                  </div>
                ) : (
                  <div className={`${dashCard} p-5 text-sm text-slate-500 dark:text-slate-400`}>
                    {today > plan.days.at(-1)!.date ? "This plan has finished. Create a new plan to keep going." : "Your plan starts soon."}
                  </div>
                )}

                {/* Missed days */}
                {missedDays.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div className="flex-1 text-sm text-rose-800 dark:text-rose-300">
                      <b>{missedDays.length} missed {missedDays.length === 1 ? "day" : "days"}.</b> Catch up by completing them. They stay red until done.
                    </div>
                    <button
                      onClick={() => setWeek(missedDays[0].week)}
                      className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shrink-0"
                    >
                      Go to first missed
                    </button>
                  </div>
                )}

                {/* Week picker */}
                <div className={`${dashCard} p-3`}>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {weeks.map((w, i) => {
                      const n = i + 1;
                      const active = n === shownWeek;
                      return (
                        <button
                          key={n}
                          onClick={() => setWeek(n)}
                          aria-pressed={active}
                          className={`shrink-0 px-3 py-2 rounded-xl text-left transition-colors ${
                            active ? "bg-primary text-white" : "hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                          }`}
                        >
                          <div className="text-xs font-semibold">Week {n}{n === currentWeek && !active ? " ·  now" : ""}</div>
                          <div className="flex gap-0.5 mt-1.5">
                            {w.map((d) => (
                              <span key={d.date} className={`w-2 h-2 rounded-full ${active && status(d) === "upcoming" ? "bg-white/40" : DOT[status(d)]}`} />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected week, sheet style */}
                <div className={`${dashCard} overflow-hidden`}>
                  <div className="px-5 py-3 flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.06]">
                    <div className="font-semibold text-sm">
                      Week {shownWeek} <span className="text-slate-400 font-medium">· {weeks[shownWeek - 1]?.[0].phase}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {weeks[shownWeek - 1]?.filter((d) => completed.has(d.date)).length ?? 0} / {weeks[shownWeek - 1]?.length ?? 7} done
                    </div>
                  </div>
                  {plan.weekNotes?.[shownWeek - 1] && (
                    <p className="px-5 py-3 text-sm text-slate-600 dark:text-slate-300 bg-primary/[0.04] border-b border-slate-200/70 dark:border-white/[0.06]">
                      <span className="font-semibold text-primary">Coach tip · </span>
                      {plan.weekNotes[shownWeek - 1]}
                    </p>
                  )}
                  <div className="hidden md:grid grid-cols-[120px_1fr_80px_150px] px-5 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 bg-slate-50 dark:bg-white/[0.02] border-b border-slate-200/70 dark:border-white/[0.06]">
                    <span>Day</span><span>Task</span><span>Time</span><span className="text-right">Status</span>
                  </div>
                  <ul>
                    {(weeks[shownWeek - 1] ?? []).map((d) => {
                      const s = status(d);
                      return (
                        <li
                          key={d.date}
                          className={`grid grid-cols-[1fr_auto] md:grid-cols-[120px_1fr_80px_150px] items-center gap-x-4 gap-y-2 px-5 py-3 border-b last:border-b-0 border-slate-200/70 dark:border-white/[0.06] border-l-4 ${
                            s === "missed"
                              ? "border-l-rose-500 bg-rose-50/60 dark:bg-rose-950/20"
                              : s === "today"
                                ? "border-l-primary bg-primary/[0.04]"
                                : s === "done"
                                  ? "border-l-emerald-500"
                                  : "border-l-transparent"
                          }`}
                        >
                          <div className="text-sm">
                            <div className={`font-semibold ${s === "missed" ? "text-rose-600" : ""}`}>
                              {s === "today" ? "Today" : fmt(d.date, { weekday: "short" })}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {fmt(d.date, { month: "short", day: "numeric" })}
                              {s === "missed" && <span className="ml-1.5 font-semibold text-rose-600">Missed</span>}
                            </div>
                          </div>
                          <Link href={d.href} className="group col-span-2 md:col-span-1 row-start-2 md:row-start-auto flex items-center gap-3 min-w-0">
                            <TaskIcon d={d} />
                            <span className="min-w-0">
                              <span className={`block text-sm font-semibold truncate group-hover:text-primary ${s === "done" ? "line-through text-slate-400" : ""}`}>
                                {d.title}
                              </span>
                              <span className="block text-xs text-slate-500 dark:text-slate-400">{d.detail}</span>
                            </span>
                            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary shrink-0" />
                          </Link>
                          <span className="hidden md:flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="w-3.5 h-3.5" /> {d.minutes}m
                          </span>
                          <div className="flex justify-end">{actionBtn(d)}</div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function TaskIcon({ d, size = "sm" }: { d: StoredPlanDay; size?: "sm" | "lg" }) {
  const { icon: Icon, cls } = MODULE_STYLE[d.module];
  return (
    <span className={`shrink-0 rounded-xl flex items-center justify-center ${cls} ${size === "lg" ? "w-12 h-12" : "w-9 h-9"}`}>
      <Icon className={size === "lg" ? "w-6 h-6" : "w-4 h-4"} />
    </span>
  );
}
