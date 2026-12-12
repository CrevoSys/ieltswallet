"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Timer } from "lucide-react";

// Study / Exam mode pieces shared by ListeningTest and ReadingTest.

export type Mode = "study" | "exam";

export const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** First screen of a test: pick Study or Exam mode. */
export function ModePicker({
  title,
  back,
  study,
  exam,
  onPick,
}: {
  title: string;
  back: string;
  study: string[];
  exam: string[];
  onPick: (m: Mode) => void;
}) {
  const card =
    "group flex flex-col rounded-xl border-2 border-border bg-card p-6 text-left transition-colors focus-visible:outline-none";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="mode-title" className="w-full max-w-3xl rounded-2xl bg-background shadow-2xl">
        <div className="border-b border-border px-6 py-5">
          <h2 id="mode-title" className="text-lg font-black">
            {title}
          </h2>
          <p className="text-muted-foreground">Two ways to take it. Which one today?</p>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <button type="button" onClick={() => onPick("study")} className={`${card} hover:border-primary focus-visible:border-primary`}>
            <BookOpen className="mb-4 h-10 w-10 text-primary" />
            <span className="text-2xl font-black text-primary">Study mode</span>
            <span className="mt-1 text-sm text-muted-foreground">Take it slowly, with every help switched on.</span>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
              {study.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="font-bold text-primary">+</span>
                  {s}
                </li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-2 font-black text-primary">
              Start learning <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
          <button type="button" onClick={() => onPick("exam")} className={`${card} hover:border-red-600 focus-visible:border-red-600`}>
            <Timer className="mb-4 h-10 w-10 text-red-600" />
            <span className="text-2xl font-black text-red-600">Exam mode</span>
            <span className="mt-1 text-sm text-muted-foreground">Real IELTS conditions. Find out where you stand today.</span>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
              {exam.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="font-bold text-red-600">–</span>
                  {s}
                </li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-2 font-black text-red-600">
              Start the clock <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        </div>
        <p className="px-6 pb-5 text-center text-sm text-muted-foreground">
          Your score is saved either way.{" "}
          <Link href={back} className="font-semibold underline-offset-2 hover:underline">
            Back to tests
          </Link>
        </p>
      </div>
    </div>
  );
}

/** Exam mode: a Start button, then 3-2-1, then onStart. onPress runs inside the click (e.g. to unlock audio playback). */
export function StartGate({ text, onPress, onStart }: { text: string; onPress?: () => void; onStart: () => void }) {
  const [n, setN] = useState<number | null>(null);
  const start = useRef(onStart);
  useEffect(() => {
    start.current = onStart;
  });
  useEffect(() => {
    if (n === null) return;
    if (n === 0) return start.current();
    const t = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      {n === null ? (
        <div role="dialog" aria-modal="true" aria-label="Start the exam" className="w-full max-w-md rounded-2xl bg-background p-8 text-center shadow-2xl">
          <Timer className="mx-auto mb-4 h-12 w-12 text-red-600" />
          <h2 className="mb-2 text-2xl font-black">Exam mode</h2>
          <p className="mb-6 text-muted-foreground">{text}</p>
          <button
            type="button"
            autoFocus
            onClick={() => {
              onPress?.();
              setN(3);
            }}
            className="w-full rounded-lg bg-red-600 px-6 py-3 text-lg font-black text-white hover:bg-red-700"
          >
            Start
          </button>
        </div>
      ) : (
        <p role="timer" aria-live="assertive" className="text-[10rem] font-black leading-none text-white tabular-nums">
          {n || ""}
        </p>
      )}
    </div>
  );
}

/** Seconds until endsAt (null while not running); calls onEnd once when it hits 0. */
export function useSecondsLeft(endsAt: number | null, onEnd: () => void) {
  const [now, setNow] = useState(0);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= endsAt) {
        clearInterval(id);
        end.current();
      }
    };
    const id = setInterval(tick, 250);
    tick();
    return () => clearInterval(id);
  }, [endsAt]);
  return endsAt === null || now === 0 ? null : Math.max(0, Math.ceil((endsAt - now) / 1000));
}

/**
 * While an exam runs: warn before closing or reloading the tab and before following an in-app link
 * (leaving cancels the test; exam answers are never saved). Returns how often the user switched away from the tab,
 * which a browser cannot block.
 */
export function useLeaveGuard(active: boolean) {
  const [away, setAway] = useState(0);
  useEffect(() => {
    if (!active) return;
    const beforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    // Capture on document runs before React's handlers, so cancelling here also stops next/link.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || a.getAttribute("target") === "_blank") return;
      if (window.confirm("Leave the exam? Your test will be cancelled and your answers lost.")) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const onVisibility = () => document.hidden && setAway((n) => n + 1);
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active]);
  return away;
}

export function AwayNotice({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span role="status" className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-xs font-bold text-amber-700 dark:text-amber-400">
      You left the test tab {count}× — that isn&apos;t allowed in the real exam
    </span>
  );
}
