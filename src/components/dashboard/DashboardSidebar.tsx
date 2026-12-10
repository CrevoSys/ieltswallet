"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Headphones,
  Mic2,
  Award,
  BookMarked,
  Calendar,
  CalendarCheck,
  LogOut,
  Plus,
  CalendarClock,
  Target,
  ChevronLeft,
  ChevronRight,
  X
} from "lucide-react";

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

  const openExamEditor = () => { setExamError(""); setDraftDate(examDate ?? ""); setEditingExam(true); };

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
      // Fit an existing study plan to the new exam date (no-op if the user has no plan). Best effort.
      await fetch("/api/user/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ today: new Date().toLocaleDateString("en-CA"), keepProgress: true }),
      }).catch(() => {});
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
    { label: "Listening", href: "/listening", icon: Headphones, active: pathname.startsWith("/listening") },
    { label: "Reading", href: "/reading", icon: BookOpen, active: pathname.startsWith("/reading") },
    { label: "AI Speaking", href: "/speaking-practice", icon: Mic2, active: pathname.startsWith("/speaking-practice") },
    { label: "Mock Tests", href: "/mock-tests", icon: Award, active: pathname.startsWith("/mock-tests") },
    { label: "Daily Vocab", href: "/dashboard/vocab", icon: BookMarked, active: pathname.startsWith("/dashboard/vocab") },
    { label: "Study Plan", href: "/dashboard/study-plan", icon: CalendarCheck, active: pathname.startsWith("/dashboard/study-plan") },
    { label: "Test Calendar", href: "/dashboard/calendar", icon: Calendar, active: pathname.startsWith("/dashboard/calendar") },
    { label: "Start New Test", href: "/listening", icon: Plus, active: false },
  ];

  // Collapsed = icon rail, expanded = icons + labels. Remembered per browser.
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    try { setExpanded(localStorage.getItem("sidebar-expanded") === "1"); } catch {}
  }, []);
  const toggleExpanded = () => {
    setExpanded((v) => {
      try { localStorage.setItem("sidebar-expanded", v ? "0" : "1"); } catch {}
      return !v;
    });
  };
  // The mobile drawer always shows labels.
  const wide = expanded || isOpenMobile;

  // Hover label shown to the right of each rail icon when collapsed.
  const tip = (label: string) => wide ? null : (
    <span className="pointer-events-none absolute left-full ml-3 px-2 py-1 rounded-md bg-slate-900 text-white text-xs font-medium whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 transition-all z-10">
      {label}
    </span>
  );
  const railBtn = `group relative h-11 rounded-xl flex items-center transition-colors focus-visible:outline-2 focus-visible:outline-white ${
    wide ? "w-full px-3 gap-3" : "w-11 justify-center"
  }`;
  const label = (text: string) => wide && <span className="text-sm font-medium truncate">{text}</span>;
  const idle = "text-white/75 hover:text-white hover:bg-white/15";

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div onClick={onCloseMobile} className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden" />
      )}

      <aside
        className={`fixed top-4 bottom-4 left-0 z-50 rounded-r-[28px] bg-primary shadow-[0_8px_30px_rgba(53,114,198,0.35)] flex flex-col py-5 transition-[width,transform] duration-300 ease-in-out lg:translate-x-0 ${
          wide ? "w-60 px-3 items-stretch" : "w-20 items-center"
        } ${isOpenMobile ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Expand / collapse (desktop) */}
        <button
          onClick={toggleExpanded}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={expanded}
          className="hidden lg:flex absolute -right-3 top-8 w-6 h-6 rounded-full bg-white text-primary shadow-md border border-slate-200 items-center justify-center hover:scale-110 transition-transform"
        >
          {expanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        <button onClick={onCloseMobile} className={`${railBtn} ${idle} lg:hidden mb-2`} aria-label="Close sidebar">
          <X className="w-5 h-5" />
        </button>

        <nav className={`flex-1 flex flex-col justify-center gap-2 ${wide ? "items-stretch" : "items-center"}`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onCloseMobile}
                aria-label={item.label}
                aria-current={item.active ? "page" : undefined}
                className={`${railBtn} ${item.active ? "bg-white text-primary shadow-sm" : idle}`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {label(item.label)}
                {tip(item.label)}
              </Link>
            );
          })}

          <div className={`h-px bg-white/25 my-2 ${wide ? "w-full" : "w-6"}`} />

          {/* Exam date: opens an editor panel beside the rail */}
          <div className="relative">
            <button
              onClick={() => (editingExam ? setEditingExam(false) : openExamEditor())}
              aria-label={validExam ? `Exam date: ${examLabel}` : "Add exam date"}
              aria-expanded={editingExam}
              className={`${railBtn} ${editingExam ? "bg-white text-primary" : idle}`}
            >
              <CalendarClock className="w-5 h-5 shrink-0" />
              {wide && (
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-medium">Exam date</span>
                  <span className="block text-[11px] opacity-80 truncate">{examLabel ?? "Add a date"}</span>
                </span>
              )}
              {daysLeft !== null && (
                <span className={`${wide ? "ml-auto" : "absolute -top-1 -right-1"} min-w-5 h-5 px-1 rounded-full bg-white text-primary text-[10px] font-bold flex items-center justify-center shadow-sm`}>
                  {daysLeft}
                </span>
              )}
              {!editingExam && tip(validExam ? `Exam · ${examLabel}` : "Add exam date")}
            </button>

            {editingExam && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setEditingExam(false)} />
                <div
                  role="dialog"
                  aria-label="Exam date"
                  onKeyDown={(e) => e.key === "Escape" && setEditingExam(false)}
                  className="absolute left-full top-1/2 -translate-y-1/2 ml-4 z-20 w-64 p-4 rounded-2xl bg-card border border-slate-200/70 dark:border-white/[0.06] shadow-xl text-slate-900 dark:text-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-primary" />
                      Exam date
                    </span>
                    {daysLeft !== null && (
                      <span className="text-[11px] font-semibold text-primary">
                        {daysLeft === 0 ? "Today" : `${daysLeft} days left`}
                      </span>
                    )}
                  </div>
                  <input
                    type="date"
                    autoFocus
                    aria-label="Exam date"
                    value={draftDate}
                    min={new Date().toLocaleDateString("en-CA")}
                    disabled={savingExam}
                    onChange={(e) => setDraftDate(e.target.value)}
                    className="mt-3 w-full h-9 px-2.5 rounded-lg border border-border bg-card text-sm"
                  />
                  <div className="mt-3 flex items-center gap-3 text-xs">
                    <button
                      disabled={savingExam || !draftDate || draftDate === examDate}
                      onClick={() => saveExamDate(draftDate)}
                      className="h-8 px-3 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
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
                  {examError && <p role="alert" className="mt-2 text-[11px] text-rose-600">{examError}</p>}
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">Target band {targetBand}</p>
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Profile + exit */}
        <div className={`flex flex-col gap-2 pt-3 ${wide ? "items-stretch" : "items-center"}`}>
          <div
            className={`group relative flex items-center gap-3 ${wide ? "px-1" : ""}`}
            tabIndex={0}
            aria-label={`${userName}${userEmail ? `, ${userEmail}` : `, ${plan} plan`}`}
          >
            <span className="w-10 h-10 shrink-0 rounded-full bg-white/20 text-white flex items-center justify-center font-semibold text-sm ring-2 ring-white/40">
              {userName.charAt(0).toUpperCase()}
            </span>
            {wide && (
              <span className="min-w-0 text-white">
                <span className="block text-sm font-semibold truncate">{userName}</span>
                <span className="block text-[11px] text-white/70 truncate">{userEmail || `${plan} Plan`}</span>
              </span>
            )}
            {tip(userEmail || `${plan} Plan`)}
          </div>
          <Link href="/" aria-label="Exit dashboard" className={`${railBtn} ${idle} hover:bg-rose-500/80`}>
            <LogOut className="w-5 h-5 shrink-0" />
            {label("Exit dashboard")}
            {tip("Exit dashboard")}
          </Link>
        </div>
      </aside>

      {/* Reserves the sidebar's width in the page's flex row on desktop */}
      <div aria-hidden className={`hidden lg:block shrink-0 transition-[width] duration-300 ${expanded ? "w-64" : "w-24"}`} />
    </>
  );
}
