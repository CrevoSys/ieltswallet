"use client";

import React, { useState } from "react";
import Link from "next/link";
import ThemeLogo from "@/components/ThemeLogo";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Mic2,
  Award,
  BookMarked,
  Calendar,
  CalendarCheck,
  LogOut,
  Plus,
  Target,
  Pencil,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardSidebarProps {
  userName: string;
  userEmail?: string;
  userImage?: string;
  plan?: string;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  examDate?: string | null;
  targetBand?: number;
  onExamDateChange?: (date: string) => void;
}

export function DashboardSidebar({
  userName,
  userEmail,
  plan = "Individual",
  isOpenMobile = false,
  onCloseMobile,
  examDate,
  targetBand = 7.5,
  onExamDateChange,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const [editingExam, setEditingExam] = useState(false);
  const [savingExam, setSavingExam] = useState(false);
  const [examError, setExamError] = useState("");
  const [draftDate, setDraftDate] = useState("");

  // examDate is "YYYY-MM-DD"; parse as local midnight so the day count does not shift by timezone.
  const exam = examDate ? new Date(`${examDate}T00:00:00`) : null;
  const validExam = exam && !Number.isNaN(exam.getTime()) ? exam : null;
  const todayMidnight = new Date(new Date().toDateString());
  const daysLeft = validExam && validExam >= todayMidnight
    ? Math.round((validExam.getTime() - todayMidnight.getTime()) / 86_400_000)
    : null;
  const examLabel = validExam
    ? validExam.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : null;

  async function saveExamDate(value: string) {
    setSavingExam(true);
    setExamError("");
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examDate: value }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || "Could not save");
      onExamDateChange?.(value);
      setEditingExam(false);
    } catch (err) {
      setExamError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSavingExam(false);
    }
  }

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, active: pathname === "/dashboard" },
    { label: "Cambridge Practice", href: "/practice/cambridge", icon: BookOpen, active: pathname.startsWith("/practice/cambridge") },
    { label: "AI Speaking", href: "/speaking-practice", icon: Mic2, active: pathname.startsWith("/speaking-practice") },
    { label: "Mock Tests", href: "/mock-tests", icon: Award, active: pathname.startsWith("/mock-tests") },
    { label: "Daily Vocab", href: "#daily-vocab", icon: BookMarked, active: false },
    { label: "Study Plan", href: "#study-plan", icon: CalendarCheck, active: false },
    { label: "Test Calendar", href: "#upcoming-schedule", icon: Calendar, active: false },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-card border-r border-slate-200/70 dark:border-white/[0.06] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 h-screen ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex-1 overflow-y-auto px-3 pt-5 pb-4 flex flex-col gap-5">
          {/* Logo */}
          <div className="flex items-center justify-between px-2">
            <Link href="/" className="flex items-center">
              <ThemeLogo sizes="96px" className="h-8 w-auto" />
            </Link>
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-muted"
              aria-label="Close Sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <Link href="/practice/cambridge" className="block px-1">
            <Button className="w-full h-10 rounded-xl bg-primary hover:bg-primary/90 active:scale-[0.98] text-white font-semibold flex items-center justify-center gap-2 text-sm transition-all">
              <Plus className="w-4 h-4" />
              Start New Test
            </Button>
          </Link>

          <nav className="flex flex-col gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium transition-colors ${
                    item.active
                      ? "bg-primary/[0.08] text-primary"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${item.active ? "text-primary" : "text-slate-400 dark:text-slate-500"}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Exam countdown; date is editable here */}
          <div className="mt-auto mx-1 p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-primary" />
                Exam date
              </span>
              {!editingExam && (
                <button
                  onClick={() => { setExamError(""); setDraftDate(examDate ?? ""); setEditingExam(true); }}
                  className="p-1 -m-1 rounded-md text-slate-400 hover:text-primary"
                  aria-label={validExam ? "Change exam date" : "Add exam date"}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {editingExam ? (
              <div className="mt-3 space-y-2">
                <input
                  type="date"
                  autoFocus
                  aria-label="Exam date"
                  value={draftDate}
                  min={new Date().toLocaleDateString("en-CA")}
                  disabled={savingExam}
                  onKeyDown={(e) => e.key === "Escape" && setEditingExam(false)}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-border bg-card text-sm"
                />
                <div className="flex items-center gap-3 text-[11px]">
                  <button
                    disabled={savingExam || !draftDate || draftDate === examDate}
                    onClick={() => saveExamDate(draftDate)}
                    className="h-7 px-3 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
                  >
                    {savingExam ? "Saving…" : "Save"}
                  </button>
                  <button onClick={() => setEditingExam(false)} className="text-slate-500 hover:text-slate-900 dark:hover:text-white">
                    Cancel
                  </button>
                  {validExam && (
                    <button disabled={savingExam} onClick={() => saveExamDate("")} className="ml-auto text-slate-500 hover:text-rose-600">
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ) : validExam ? (
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{examLabel}</span>
                {daysLeft !== null && (
                  <span className="text-[11px] font-semibold text-primary">
                    {daysLeft === 0 ? "Today" : `${daysLeft} days left`}
                  </span>
                )}
              </div>
            ) : (
              <button
                onClick={() => { setExamError(""); setDraftDate(""); setEditingExam(true); }}
                className="mt-2 text-sm font-medium text-primary hover:underline"
              >
                + Add your exam date
              </button>
            )}
            {examError && <p role="alert" className="mt-2 text-[11px] text-rose-600">{examError}</p>}
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Target band {targetBand}</p>
          </div>
        </div>

        {/* Profile + exit in one row */}
        <div className="px-4 py-3 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">{userName}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{userEmail || `${plan} Plan`}</div>
          </div>
          <Link
            href="/"
            aria-label="Exit dashboard"
            title="Exit dashboard"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </Link>
        </div>
      </aside>
    </>
  );
}
