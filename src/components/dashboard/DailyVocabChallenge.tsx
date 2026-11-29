"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Volume2, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { dashCard } from "./card";
import type { VocabWord } from "@/lib/ielts/vocab";

/** Dashboard card: today's 10 words from the MongoDB vocabulary, one at a time. */
export function DailyVocabChallenge() {
  const [words, setWords] = useState<VocabWord[] | null>(null);
  const [index, setIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const day = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD, so the set changes at the user's midnight
    fetch(`/api/vocab?day=${day}`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setWords)
      .catch(() => setWords([]));
  }, []);

  const word = words?.[index];
  const step = (d: number) => words?.length && setIndex((i) => (i + d + words.length) % words.length);

  const pronounce = () => {
    if (!word || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word.word);
    u.lang = "en-GB";
    u.rate = 0.85;
    const british = window.speechSynthesis.getVoices().find((v) => v.lang.includes("en-GB"));
    if (british) u.voice = british;
    u.onend = u.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const label = "text-xs font-medium text-slate-500 dark:text-slate-400";
  const iconBtn =
    "w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors";

  return (
    <section aria-label="Word of the day" className={`${dashCard} w-full`}>
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 sm:pt-6">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Word of the day</h2>
          <Link href="/dashboard/vocab" className="text-xs font-semibold text-primary hover:underline">
            Today&apos;s 10 words &amp; full list →
          </Link>
        </div>
        {words && words.length > 1 && (
          <div className="flex items-center gap-1">
            <button onClick={() => step(-1)} className={iconBtn} aria-label="Previous word">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-slate-500 tabular-nums w-9 text-center">
              {index + 1}/{words.length}
            </span>
            <button onClick={() => step(1)} className={iconBtn} aria-label="Next word">
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {!words ? (
        <div className="p-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : !word ? (
        <p className="p-6 text-sm text-slate-500 dark:text-slate-400">Vocabulary is not available right now.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 lg:divide-x divide-slate-100 dark:divide-white/[0.06]">
          {/* The word */}
          <div className="p-5 sm:p-6 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[34px] leading-tight font-semibold tracking-tight font-serif text-slate-900 dark:text-white break-words">
                  {word.word}
                </h3>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{word.pronunciation}</span> · <span>{word.level}</span>
                </div>
              </div>
              <button
                onClick={pronounce}
                aria-label="Play British pronunciation"
                className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                  isSpeaking ? "bg-primary text-white" : "bg-primary/10 text-primary hover:bg-primary/15"
                }`}
              >
                <Volume2 className={`w-5 h-5 ${isSpeaking ? "animate-pulse" : ""}`} />
              </button>
            </div>
          </div>

          {/* Meaning and synonym */}
          <div className="p-5 sm:p-6 space-y-5 border-t lg:border-t-0 border-slate-100 dark:border-white/[0.06]">
            <div className="space-y-2">
              <div className={label}>Bangla</div>
              <p className="text-lg font-medium text-slate-900 dark:text-white">{word.bangla}</p>
            </div>
            <div className="space-y-2">
              <div className={label}>Synonym</div>
              <p className="text-sm text-slate-700 dark:text-slate-200">{word.synonym}</p>
            </div>
          </div>

          {/* Example */}
          <div className="p-5 sm:p-6 space-y-2 border-t lg:border-t-0 border-slate-100 dark:border-white/[0.06]">
            <div className={label}>Example</div>
            <blockquote className="pl-4 border-l-2 border-primary text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {word.example}
            </blockquote>
          </div>
        </div>
      )}
    </section>
  );
}
