"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Loader2, Lock, Search, Volume2 } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { dashCard } from "@/components/dashboard/card";
import { toCsv, VOCAB_LEVELS, type VocabWord } from "@/lib/ielts/vocab";

interface Profile {
  name?: string;
  email?: string;
  plan?: string;
  onboardingData?: { targetBand?: string; examDate?: string };
}

const PAGE_SIZE = 50;
const LEVEL_STYLE: Record<string, string> = {
  Beginner: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  Intermediate: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  Advanced: "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
};

const speak = (text: string) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  window.speechSynthesis.speak(u);
};

/** Bolds the word (or its first word, for phrases) inside the example sentence. */
function Highlight({ text, word }: { text: string; word: string }) {
  const stem = word.split(" ")[0].replace(/[^a-z]/gi, "").slice(0, Math.max(4, word.length - 2));
  const i = stem ? text.toLowerCase().indexOf(stem.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  const end = text.slice(i).search(/[^a-zA-Z-]/);
  const j = end < 0 ? text.length : i + end;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-primary/10 text-primary font-semibold rounded px-0.5">{text.slice(i, j)}</mark>
      {text.slice(j)}
    </>
  );
}

export default function VocabPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [today, setToday] = useState<VocabWord[]>([]);
  const [words, setWords] = useState<VocabWord[]>([]);
  const [locked, setLocked] = useState(false); // free plan: the full sheet needs Premium
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/user/profile").then((r) => (r.ok ? r.json() : null)).then(setProfile).catch(() => {});
    const fail = () => setError("Could not load the vocabulary list.");
    fetch(`/api/vocab?day=${new Date().toLocaleDateString("en-CA")}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setToday)
      .catch(fail)
      .finally(() => setLoading(false));
    fetch("/api/vocab", { cache: "no-store" }) // skip any copy cached before the Premium lock existed
      .then(async (r) => {
        if (r.status === 403) {
          setLocked(true);
          setTotal((await r.json()).total ?? 0);
        } else if (r.ok) setWords(await r.json());
        else fail();
      })
      .catch(fail);
  }, []);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return words.filter(
      (w) =>
        (!level || w.level === level) &&
        (!q || [w.word, w.bangla, w.synonym].some((f) => f.toLowerCase().includes(q)))
    );
  }, [words, query, level]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const isFiltered = Boolean(query || level);

  const exportCsv = () => {
    // BOM so Excel reads UTF-8 (curly quotes, accents) correctly.
    const blob = new Blob(["﻿" + toCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: isFiltered ? `ielts-vocabulary-${filtered.length}-words.csv` : `ielts-vocabulary-${words.length}.csv`,
    });
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetPage = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };
  const select = "h-10 px-3 rounded-xl bg-card border border-slate-200/70 dark:border-white/[0.06] text-sm";
  const examDate = profile?.onboardingData?.examDate || null;
  const targetBand = Number(profile?.onboardingData?.targetBand) || 7.5;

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

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-2 pb-10">
          <div className="max-w-[1600px] mx-auto space-y-8">
            {/* Today's 10 words */}
            <section className="space-y-4">
              <div className="pt-1">
                <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">Daily Vocab</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  10 new IELTS words for {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}. A fresh set every day.
                </p>
              </div>

              {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
              {loading ? (
                <div className={`${dashCard} p-10 flex justify-center`}><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
                  {today.map((w, i) => (
                    <article key={w.id} className={`${dashCard} p-4 flex flex-col gap-3`}>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-400 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${LEVEL_STYLE[w.level] ?? ""}`}>{w.level}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-semibold tracking-tight font-serif break-words">{w.word}</h3>
                          <button onClick={() => speak(w.word)} aria-label={`Pronounce ${w.word}`} className="p-1 rounded-md text-slate-400 hover:text-primary hover:bg-primary/10">
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">{w.pronunciation}</div>
                      </div>
                      <p className="text-base font-medium text-slate-800 dark:text-slate-200">{w.bangla}</p>
                      <blockquote className="text-sm text-slate-600 dark:text-slate-400 border-l-2 border-primary/40 pl-3">
                        <Highlight text={w.example} word={w.word} />
                      </blockquote>
                      <div className="mt-auto text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">Synonym:</span> {w.synonym}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Full word sheet */}
            <section className={`${dashCard} overflow-hidden`}>
              <div className="p-5 flex flex-col gap-4 border-b border-slate-200/70 dark:border-white/[0.06]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">IELTS Vocabulary Sheet</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {locked ? `${total} words · Premium` : isFiltered ? `${filtered.length} of ${words.length} words` : `${words.length} words`}
                    </p>
                  </div>
                  {locked ? (
                    <Link
                      href="/pricing"
                      className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 text-sm font-semibold hover:bg-slate-300 dark:hover:bg-white/15"
                      title="Export is a Premium feature"
                    >
                      <Lock className="w-4 h-4" /> Export (CSV) · Premium
                    </Link>
                  ) : <button
                    onClick={exportCsv}
                    disabled={!filtered.length}
                    className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    Export {isFiltered ? `${filtered.length} words` : "all"} (CSV)
                  </button>}
                </div>
                {!locked && <div className="flex flex-wrap gap-2">
                  <label className="relative flex-1 min-w-48">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={query}
                      onChange={(e) => resetPage(setQuery)(e.target.value)}
                      placeholder="Search word, Bangla or synonym"
                      aria-label="Search vocabulary"
                      className={`${select} w-full pl-9`}
                    />
                  </label>
                  <select value={level} onChange={(e) => resetPage(setLevel)(e.target.value)} aria-label="Level" className={select}>
                    <option value="">All levels</option>
                    {VOCAB_LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>}
              </div>

              {/* Spreadsheet-style grid; free users see today's words blurred behind a lock */}
              <div className="relative">
              <div className={locked ? "overflow-hidden blur-sm select-none pointer-events-none" : "overflow-x-auto"} aria-hidden={locked || undefined}>
                <table className="w-full min-w-[1000px] border-collapse text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-50 dark:bg-white/[0.03] text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {["#", "Word", "Pronunciation", "Bangla", "Synonym", "Example", "Listen"].map((h) => (
                        <th key={h} className="px-3 py-2.5 border-b border-r last:border-r-0 border-slate-200 dark:border-white/[0.06] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(locked ? today : rows).map((w, i) => (
                      <tr key={w.id} className="even:bg-slate-50/50 dark:even:bg-white/[0.015] hover:bg-primary/[0.04] align-top">
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] text-xs text-slate-400 tabular-nums text-right w-12">{(current - 1) * PAGE_SIZE + i + 1}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] font-semibold whitespace-nowrap">{w.word}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] text-xs font-mono text-slate-500 whitespace-nowrap">{w.pronunciation}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] min-w-40">{w.bangla}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] min-w-40 text-slate-600 dark:text-slate-400">{w.synonym}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] min-w-72 text-slate-600 dark:text-slate-400">{w.example}</td>
                        <td className="px-3 py-2 border-b border-slate-100 dark:border-white/[0.04] w-16 text-center align-middle">
                          <button onClick={() => speak(w.word)} aria-label={`Pronounce ${w.word}`} className="p-1 rounded-md text-slate-400 hover:text-primary hover:bg-primary/10">
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!locked && words.length > 0 && rows.length === 0 && (
                      <tr><td colSpan={7} className="px-3 py-10 text-center text-slate-500">No words match these filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              {locked && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-white/40 dark:bg-black/30">
                  <span className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Lock className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold">The full vocabulary sheet is a Premium feature</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">Unlock all {total || ""} words with search, filters and CSV export. Today&apos;s words above stay free.</p>
                  </div>
                  <Link href="/pricing" className="h-10 px-5 inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-semibold">
                    <Lock className="w-4 h-4" /> Unlock
                  </Link>
                </div>
              )}
              </div>

              {!locked && <div className="px-5 py-3 flex items-center justify-between text-sm border-t border-slate-200/70 dark:border-white/[0.06]">
                <span className="text-slate-500 text-xs">
                  {filtered.length ? `${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, filtered.length)} of ${filtered.length}` : "0 words"}
                </span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage(current - 1)} disabled={current <= 1} aria-label="Previous page" className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted disabled:opacity-40">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-slate-500 tabular-nums px-2">Page {current} / {pages}</span>
                  <button onClick={() => setPage(current + 1)} disabled={current >= pages} aria-label="Next page" className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted disabled:opacity-40">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
