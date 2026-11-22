"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Download, Loader2, Search, Volume2 } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { dashCard } from "@/components/dashboard/card";
import { dailyWords, toCsv, VOCAB_URL, type VocabWord } from "@/lib/vocab";

interface Profile {
  name?: string;
  email?: string;
  plan?: string;
  onboardingData?: { targetBand?: string; examDate?: string };
}

const PAGE_SIZE = 50;
const BAND_STYLE: Record<VocabWord["band"], string> = {
  "6": "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300",
  "7": "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  "8": "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
  "9": "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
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
  const [words, setWords] = useState<VocabWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [band, setBand] = useState("");
  const [pos, setPos] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/user/profile").then((r) => (r.ok ? r.json() : null)).then(setProfile).catch(() => {});
    fetch(VOCAB_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setWords)
      .catch(() => setError("Could not load the vocabulary list."))
      .finally(() => setLoading(false));
  }, []);

  const today = useMemo(() => dailyWords(words), [words]);
  const topics = useMemo(() => [...new Set(words.map((w) => w.topic))].sort(), [words]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return words.filter(
      (w) =>
        (!topic || w.topic === topic) &&
        (!band || w.band === band) &&
        (!pos || w.pos === pos) &&
        (!q || w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q))
    );
  }, [words, query, topic, band, pos]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const isFiltered = Boolean(query || topic || band || pos);

  const exportCsv = () => {
    // BOM so Excel reads UTF-8 (curly quotes, accents) correctly.
    const blob = new Blob(["﻿" + toCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: isFiltered ? `ielts-vocabulary-${filtered.length}-words.csv` : "ielts-vocabulary-1200.csv",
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
                  {today.map((w, i) => {
                    const expanded = open === w.id;
                    return (
                      <article key={w.id} className={`${dashCard} p-4 flex flex-col gap-3`}>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-400 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${BAND_STYLE[w.band]}`}>Band {w.band}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-semibold tracking-tight font-serif break-words">{w.word}</h3>
                            <button onClick={() => speak(w.word)} aria-label={`Pronounce ${w.word}`} className="p-1 rounded-md text-slate-400 hover:text-primary hover:bg-primary/10">
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 italic">{w.pos} · {w.topic}</div>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300">{w.meaning}</p>
                        <blockquote className="text-sm text-slate-600 dark:text-slate-400 border-l-2 border-primary/40 pl-3">
                          <Highlight text={w.example} word={w.word} />
                        </blockquote>
                        <button
                          onClick={() => setOpen(expanded ? null : w.id)}
                          aria-expanded={expanded}
                          className="mt-auto h-9 px-3 inline-flex items-center justify-between rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-muted"
                        >
                          {expanded ? "Hide usage" : "Show usage"}
                          <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
                        </button>
                        {expanded && (
                          <div className="rounded-lg bg-primary/[0.05] p-3 text-sm text-slate-700 dark:text-slate-300">
                            <div className="text-[11px] font-semibold uppercase tracking-wide text-primary mb-1">How to use it</div>
                            {w.usage}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 1200-word sheet */}
            <section className={`${dashCard} overflow-hidden`}>
              <div className="p-5 flex flex-col gap-4 border-b border-slate-200/70 dark:border-white/[0.06]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">IELTS Vocabulary Sheet</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isFiltered ? `${filtered.length} of ${words.length} words` : `${words.length} words`} across {topics.length} topics
                    </p>
                  </div>
                  <button
                    onClick={exportCsv}
                    disabled={!filtered.length}
                    className="h-10 px-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    Export {isFiltered ? `${filtered.length} words` : "all"} (CSV)
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="relative flex-1 min-w-48">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={query}
                      onChange={(e) => resetPage(setQuery)(e.target.value)}
                      placeholder="Search word or meaning"
                      aria-label="Search vocabulary"
                      className={`${select} w-full pl-9`}
                    />
                  </label>
                  <select value={topic} onChange={(e) => resetPage(setTopic)(e.target.value)} aria-label="Topic" className={select}>
                    <option value="">All topics</option>
                    {topics.map((t) => <option key={t}>{t}</option>)}
                  </select>
                  <select value={band} onChange={(e) => resetPage(setBand)(e.target.value)} aria-label="Band" className={select}>
                    <option value="">All bands</option>
                    {["6", "7", "8", "9"].map((b) => <option key={b} value={b}>Band {b}</option>)}
                  </select>
                  <select value={pos} onChange={(e) => resetPage(setPos)(e.target.value)} aria-label="Part of speech" className={select}>
                    <option value="">All types</option>
                    {["noun", "verb", "adjective", "adverb", "phrase"].map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              {/* Spreadsheet-style grid */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] border-collapse text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-50 dark:bg-white/[0.03] text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {["#", "Word", "Type", "Band", "Topic", "Meaning", "Example", "Usage"].map((h) => (
                        <th key={h} className="px-3 py-2.5 border-b border-r last:border-r-0 border-slate-200 dark:border-white/[0.06] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((w) => (
                      <tr key={w.id} className="even:bg-slate-50/50 dark:even:bg-white/[0.015] hover:bg-primary/[0.04] align-top">
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] text-xs text-slate-400 tabular-nums text-right w-12">{w.id}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] font-semibold whitespace-nowrap">{w.word}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] text-xs italic text-slate-500">{w.pos}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04]">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${BAND_STYLE[w.band]}`}>{w.band}</span>
                        </td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] text-xs whitespace-nowrap">{w.topic}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] min-w-56">{w.meaning}</td>
                        <td className="px-3 py-2 border-b border-r border-slate-100 dark:border-white/[0.04] min-w-72 text-slate-600 dark:text-slate-400">{w.example}</td>
                        <td className="px-3 py-2 border-b border-slate-100 dark:border-white/[0.04] min-w-64 text-slate-600 dark:text-slate-400">{w.usage}</td>
                      </tr>
                    ))}
                    {!loading && rows.length === 0 && (
                      <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-500">No words match these filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="px-5 py-3 flex items-center justify-between text-sm border-t border-slate-200/70 dark:border-white/[0.06]">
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
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
