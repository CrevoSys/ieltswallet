"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Timer, TriangleAlert } from "lucide-react";
import { toast } from "react-toastify";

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

/** How many tab switches before the "not allowed in the real exam" warning appears. */
const AWAY_WARN_AT = 2;

/**
 * While an exam runs: an in-app link or the browser's Back button opens a "Leave the exam?" modal (leaving cancels
 * the test; exam answers are never saved), and closing or reloading the tab gets the browser's own prompt (browsers
 * don't allow a custom one). Switching tabs can't be blocked, so it is counted; from the AWAY_WARN_AT-th time a
 * warning toast shows on return.
 * Render `modal` at the page root (not inside the blurred header, which would trap position: fixed).
 */
export function useLeaveGuard(active: boolean) {
  const router = useRouter();
  const [away, setAway] = useState(0);
  // "back": the browser's Back button, held by a duplicate history entry.
  const [leaveTo, setLeaveTo] = useState<URL | "back" | null>(null);
  const awayRef = useRef(0);
  const leaving = useRef(false);
  useEffect(() => {
    if (!active) return;
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (leaving.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    // Capture on document runs before React's handlers, so cancelling here also stops next/link.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.closest("[data-leave-modal]")) return;
      e.preventDefault();
      e.stopPropagation();
      setLeaveTo(new URL(a.href));
    };
    const onVisibility = () => {
      if (document.hidden) setAway((awayRef.current += 1));
      else if (awayRef.current >= AWAY_WARN_AT)
        toast.warn(
          `You've switched away from this test ${awayRef.current} times. In the real IELTS exam, leaving the test screen isn't allowed and can end your test.`,
          { toastId: "exam-away", autoClose: 8000 },
        );
    };
    // Back pops the marked duplicate entry; push it again so the page stays, and ask first.
    // shortcut: the duplicate stays after the exam ends, so Back then needs two presses; fine until someone minds.
    const guard = () => window.history.pushState({ ...window.history.state, examGuard: true }, "", window.location.href);
    if (!window.history.state?.examGuard) guard();
    const onPopState = () => {
      if (leaving.current || window.history.state?.examGuard) return;
      guard();
      setLeaveTo("back");
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("popstate", onPopState);
    };
  }, [active]);

  const leave = () => {
    if (!leaveTo) return;
    leaving.current = true;
    if (leaveTo === "back") window.history.go(-2);
    else if (leaveTo.origin === window.location.origin) router.push(leaveTo.pathname + leaveTo.search + leaveTo.hash);
    else window.location.assign(leaveTo.href);
  };

  const modal = !active ? null : leaveTo ? (
    <WarnModal
      title="Leave the exam?"
      text="If you leave now, your test is cancelled and your answers are lost. In the real exam you can't leave until it's over."
      onClose={() => setLeaveTo(null)}
    >
      <button type="button" onClick={() => setLeaveTo(null)} autoFocus className="flex-1 rounded-lg bg-primary px-4 py-2.5 font-bold text-primary-foreground hover:opacity-90">
        Stay in the exam
      </button>
      <button type="button" onClick={leave} className="flex-1 rounded-lg border border-red-600 px-4 py-2.5 font-bold text-red-600 hover:bg-red-600 hover:text-white">
        Leave and cancel
      </button>
    </WarnModal>
  ) : null;

  return { away, modal };
}

function WarnModal({ title, text, onClose, children }: { title: string; text: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div data-leave-modal className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div role="alertdialog" aria-modal="true" aria-labelledby="warn-title" aria-describedby="warn-text" className="w-full max-w-md rounded-2xl bg-background p-6 shadow-2xl">
        <TriangleAlert className="mb-3 h-10 w-10 text-red-600" />
        <h2 id="warn-title" className="mb-2 text-xl font-black">
          {title}
        </h2>
        <p id="warn-text" className="mb-6 text-muted-foreground">
          {text}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">{children}</div>
      </div>
    </div>
  );
}

export function AwayNotice({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span role="status" className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-xs font-bold text-amber-700 dark:text-amber-400">
      You left the test tab {count}× — that isn&apos;t allowed in the real exam
    </span>
  );
}
