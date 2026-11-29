"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, MapPin, ArrowRight, Users } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { dashCard } from "@/components/dashboard/card";
import { getMonthEvents, isoDay, KIND_META, type CalendarEvent, type EventKind } from "@/lib/ielts/calendar-events";

interface Profile {
  name?: string;
  email?: string;
  plan?: string;
  onboardingData?: { targetBand?: string; examDate?: string };
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const KINDS: EventKind[] = ["ielts", "mock", "partial", "exam"];

export default function CalendarPage() {
  const now = new Date();
  const todayIso = isoDay(now.getFullYear(), now.getMonth(), now.getDate());
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(todayIso);
  const [shown, setShown] = useState<Set<EventKind>>(new Set(KINDS));
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then(setProfile)
      .catch(() => {});
  }, []);

  const examDate = profile?.onboardingData?.examDate || null;
  const targetBand = Number(profile?.onboardingData?.targetBand) || 7.5;

  const events = useMemo(
    () => getMonthEvents(cursor.y, cursor.m, examDate).filter((e) => shown.has(e.kind)),
    [cursor, examDate, shown]
  );
  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of events) map.set(e.date, [...(map.get(e.date) ?? []), e]);
    return map;
  }, [events]);

  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const offset = new Date(cursor.y, cursor.m, 1).getDay();
  const cells = Math.ceil((offset + daysInMonth) / 7) * 7;
  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const move = (delta: number) => {
    const d = new Date(cursor.y, cursor.m + delta, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
    setSelected(isoDay(d.getFullYear(), d.getMonth(), 1));
  };
  const goToday = () => {
    setCursor({ y: now.getFullYear(), m: now.getMonth() });
    setSelected(todayIso);
  };
  const toggleKind = (k: EventKind) =>
    setShown((s) => {
      const next = new Set(s);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  const selectedEvents = byDay.get(selected) ?? [];
  const selectedLabel = new Date(`${selected}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const myUpcoming = events.filter((e) => e.kind !== "ielts" && e.date >= todayIso).slice(0, 4);
  const counts = KINDS.map((k) => [k, getMonthEvents(cursor.y, cursor.m, examDate).filter((e) => e.kind === k).length] as const);

  return (
    <div className="min-h-screen bg-[#F6F8FB] dark:bg-background text-slate-900 dark:text-slate-100 flex antialiased">
      <DashboardSidebar
        userName={profile?.name ?? "IELTS Candidate"}
        userEmail={profile?.email}
        plan={profile?.plan}
        examDate={examDate}
        targetBand={targetBand}
        onExamDateChange={(d) => setProfile((p) => (p ? { ...p, onboardingData: { ...p.onboardingData, examDate: d } } : p))}
        isOpenMobile={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <DashboardTopBar onOpenMobileSidebar={() => setMobileOpen(true)} targetBand={targetBand} userName={profile?.name} />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-2 pb-10 flex flex-col">
          <div className="w-full max-w-[1600px] mx-auto flex-1 flex flex-col gap-4">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-1">
              <div>
                <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">Test Calendar</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Official IELTS slots, your mock test registrations and partial tests in one place.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {counts.map(([k, n]) => {
                  const on = shown.has(k);
                  return (
                    <button
                      key={k}
                      onClick={() => toggleKind(k)}
                      aria-pressed={on}
                      className={`h-9 px-3 inline-flex items-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                        on ? "bg-card border-slate-200 dark:border-white/10" : "bg-transparent border-dashed border-slate-300 dark:border-white/10 text-slate-400"
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${on ? KIND_META[k].dot : "bg-slate-300 dark:bg-white/20"}`} />
                      {KIND_META[k].label}
                      <span className="text-slate-400 font-medium">{n}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 flex flex-col xl:flex-row gap-4 min-h-0">
              {/* Month grid */}
              <section className={`${dashCard} flex-1 flex flex-col min-w-0 overflow-hidden`}>
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200/70 dark:border-white/[0.06]">
                  <h2 className="text-lg font-semibold">{monthLabel}</h2>
                  <div className="flex items-center gap-1">
                    <button onClick={goToday} className="h-8 px-3 rounded-lg text-xs font-semibold border border-slate-200 dark:border-white/10 hover:bg-muted">
                      Today
                    </button>
                    <button onClick={() => move(-1)} aria-label="Previous month" className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button onClick={() => move(1)} aria-label="Next month" className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 text-[11px] font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-200/70 dark:border-white/[0.06]">
                  {WEEKDAYS.map((d) => (
                    <div key={d} className="px-2 py-2 text-center sm:text-left">{d}</div>
                  ))}
                </div>

                <div className="grid grid-cols-7 flex-1 auto-rows-fr">
                  {Array.from({ length: cells }, (_, i) => {
                    const day = i - offset + 1;
                    const inMonth = day >= 1 && day <= daysInMonth;
                    if (!inMonth)
                      return <div key={i} className="min-h-16 sm:min-h-28 border-b border-r border-slate-100 dark:border-white/[0.04] bg-slate-50/60 dark:bg-white/[0.01]" />;
                    const date = isoDay(cursor.y, cursor.m, day);
                    const dayEvents = byDay.get(date) ?? [];
                    const isToday = date === todayIso;
                    const isSel = date === selected;
                    const past = date < todayIso;
                    return (
                      <button
                        key={i}
                        onClick={() => setSelected(date)}
                        aria-label={`${date}, ${dayEvents.length} events`}
                        aria-pressed={isSel}
                        className={`min-h-16 sm:min-h-28 p-1.5 sm:p-2 text-left flex flex-col gap-1 border-b border-r border-slate-100 dark:border-white/[0.04] transition-colors ${
                          isSel ? "bg-primary/[0.06] ring-2 ring-inset ring-primary/40" : "hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                        } ${past ? "opacity-60" : ""}`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs tabular-nums ${
                            isToday ? "bg-primary text-white font-semibold" : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {day}
                        </span>
                        {/* Dots on phones, chips on larger screens */}
                        <span className="flex sm:hidden gap-0.5 flex-wrap px-1">
                          {dayEvents.map((e) => <span key={e.id} className={`w-1.5 h-1.5 rounded-full ${KIND_META[e.kind].dot}`} />)}
                        </span>
                        <span className="hidden sm:flex flex-col gap-1 min-w-0">
                          {dayEvents.slice(0, 3).map((e) => (
                            <span key={e.id} className={`truncate rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${KIND_META[e.kind].chip}`}>
                              {e.time !== "All day" && <span className="opacity-70">{e.time.replace(":00", "")} </span>}
                              {e.title}
                            </span>
                          ))}
                          {dayEvents.length > 3 && <span className="text-[11px] text-slate-500 px-1">+{dayEvents.length - 3} more</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Day detail + my upcoming */}
              <aside className="w-full xl:w-96 shrink-0 flex flex-col gap-4">
                <div className={`${dashCard} p-5`}>
                  <h3 className="font-semibold">{selectedLabel}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedEvents.length ? `${selectedEvents.length} event${selectedEvents.length > 1 ? "s" : ""}` : "Nothing scheduled"}
                  </p>
                  <ul className="mt-4 space-y-3">
                    {selectedEvents.map((e) => <EventRow key={e.id} e={e} past={e.date < todayIso} />)}
                  </ul>
                </div>

                <div className={`${dashCard} p-5`}>
                  <h3 className="font-semibold">My upcoming tests</h3>
                  <ul className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {myUpcoming.length === 0 && <li className="py-3 text-sm text-slate-500">Nothing left this month.</li>}
                    {myUpcoming.map((e) => (
                      <li key={e.id}>
                        <button onClick={() => setSelected(e.date)} className="w-full py-3 flex items-center gap-3 text-left">
                          <span className={`w-1 self-stretch rounded-full ${KIND_META[e.kind].dot}`} />
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm font-medium truncate">{e.title}</span>
                            <span className="block text-xs text-slate-500">
                              {new Date(`${e.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · {e.time}
                            </span>
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function EventRow({ e, past }: { e: CalendarEvent; past: boolean }) {
  const meta = KIND_META[e.kind];
  return (
    <li className={`rounded-xl border p-3 ${meta.chip}`}>
      <div className="text-[11px] font-semibold uppercase tracking-wide opacity-80">{meta.label}</div>
      <div className="text-sm font-semibold mt-0.5 text-slate-900 dark:text-white">{e.title}</div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{e.time}</span>
        <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{e.detail}</span>
        {e.seatsLeft !== undefined && (
          <span className={`inline-flex items-center gap-1 ${e.seatsLeft === 0 ? "text-rose-600 font-semibold" : ""}`}>
            <Users className="w-3.5 h-3.5" />
            {e.seatsLeft === 0 ? "Fully booked" : `${e.seatsLeft} seats left`}
          </span>
        )}
      </div>
      {e.href && !past && (
        <Link href={e.href} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          {e.kind === "mock" ? "Go to mock test" : "Open test"} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </li>
  );
}
