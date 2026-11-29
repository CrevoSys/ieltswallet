"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, RotateCcw } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import TypingOnboarding, { learnSteps } from "@/components/typing/TypingOnboarding";
import { Button } from "@/components/ui/button";
import { Keyboard, fingerForKey } from "@/components/ui/keyboard";
import { cn } from "@/lib/utils";

// Each lesson adds keys on top of the home row, ending with real words.
const lessons = [
  { title: "F and J", text: "fff jjj fjfj jfjf ff jj fj" },
  { title: "D and K", text: "ddd kkk dkdk fdjk kdjf dk" },
  { title: "S and L", text: "sss lll slsl sdfjkl lkjfds" },
  { title: "A and ;", text: "aaa ;;; a;a; asdf jkl; ;lkj fdsa" },
  { title: "G and H", text: "ggg hhh ghgh fgjh hjgf" },
  { title: "Home row words", text: "ask sad lad dad fall hall flask glass salad" },
  { title: "Everyday words", text: "the and you are for with this that have from" },
];

const keyCode = (c: string) => (c === " " ? "Space" : c === ";" ? "Semicolon" : `Key${c.toUpperCase()}`);

function useErrorSound() {
  const ctx = useRef<AudioContext | null>(null);
  return useCallback(() => {
    ctx.current ??= new AudioContext();
    const ac = ctx.current;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "square";
    osc.frequency.value = 140;
    gain.gain.setValueAtTime(0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.18);
  }, []);
}

export default function LearnTypingPage() {
  // The guide opens first; keys only count once the learner clicks "Start learning".
  const [started, setStarted] = useState(false);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [pos, setPos] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  // Positions where the learner pressed a wrong key at least once.
  const [missed, setMissed] = useState<Set<number>>(new Set());
  const [shake, setShake] = useState(0);
  const playError = useErrorSound();

  const lesson = lessons[lessonIndex];
  const done = pos >= lesson.text.length;
  const next = lesson.text[pos];

  const start = (i: number) => {
    setLessonIndex(i);
    setPos(0);
    setMistakes(0);
    setMissed(new Set());
  };

  useEffect(() => {
    if (!started || done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      e.preventDefault(); // stop space from scrolling the page
      if (e.key.toLowerCase() === next) {
        setPos((p) => p + 1);
      } else {
        playError();
        setMistakes((m) => m + 1);
        setMissed((s) => new Set(s).add(pos));
        setShake((n) => n + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, done, next, pos, playError]);

  // Show a window of tiles around the cursor so long lessons fit on one line.
  const from = Math.max(0, Math.min(pos - 3, lesson.text.length - 10));
  const tiles = lesson.text.slice(from, from + 10).split("");
  const accuracy = Math.round((lesson.text.length / (lesson.text.length + mistakes)) * 100);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 pt-4 pb-16 md:px-10">
        <Link
          href="/typing-practice"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to practice
        </Link>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Learn to type</h1>
        <p className="mt-2 text-muted-foreground">
          Rest your fingers on the home row and press the key that lights up. Don&apos;t look down.
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Lessons">
          {lessons.map((l, i) => (
            <button
              key={l.title}
              type="button"
              onClick={() => start(i)}
              aria-pressed={i === lessonIndex}
              className={cn(
                "min-h-9 rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta/40",
                i === lessonIndex ? "bg-cta text-white" : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {i + 1}. {l.title}
            </button>
          ))}
        </div>

        <section className="mt-10 flex flex-col items-center" aria-live="polite">
          {done ? (
            <div className="flex min-h-36 flex-col items-center justify-center text-center">
              <p className="text-2xl font-semibold text-foreground">Lesson complete</p>
              <p className="mt-1 text-muted-foreground">{accuracy}% accuracy · {mistakes} mistakes</p>
              <div className="mt-5 flex gap-3">
                <Button variant="outline" onClick={() => start(lessonIndex)} className="rounded-xl">
                  <RotateCcw className="h-4 w-4" /> Try again
                </Button>
                {lessonIndex < lessons.length - 1 && (
                  <Button onClick={() => start(lessonIndex + 1)} className="rounded-xl bg-cta text-white hover:bg-cta-hover">
                    Next lesson
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div key={shake} className={cn("flex min-h-28 items-end gap-2 sm:gap-3", shake > 0 && "animate-[shake_0.25s]")}>
                {tiles.map((c, i) => {
                  const at = from + i;
                  const typed = at < pos;
                  const current = at === pos;
                  return (
                    <div key={at} className="flex flex-col items-center gap-2">
                      <span className={cn("h-4 text-emerald-600", !typed && "invisible")}>
                        <Check className={cn("h-4 w-4", missed.has(at) && "text-amber-500")} />
                      </span>
                      <span
                        className={cn(
                          "flex h-12 w-10 items-center justify-center rounded-lg border font-mono text-xl sm:h-14 sm:w-12",
                          typed && "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
                          current && "border-cta bg-background text-foreground shadow-sm",
                          current && missed.has(at) && "border-destructive bg-destructive/10",
                          !typed && !current && "border-border bg-background text-muted-foreground"
                        )}
                      >
                        {c === " " ? "␣" : c}
                      </span>
                      <span className={cn("h-0.5 w-6 rounded-full", current ? "bg-cta" : "bg-transparent")} />
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 h-5 text-sm text-muted-foreground">
                {fingerForKey(keyCode(next)) && (
                  <>
                    Use your <span className="font-medium text-foreground">{fingerForKey(keyCode(next))}</span>
                  </>
                )}
              </p>
            </>
          )}

          <div className="mt-8 w-full overflow-x-auto">
            <Keyboard enableSound highlightKey={done ? null : keyCode(next)} className="xl:[zoom:1.75]" />
          </div>
        </section>
      </main>
      <TypingOnboarding
        isOpen={!started}
        onClose={() => setStarted(true)}
        steps={learnSteps}
        finishLabel="Start learning"
      />
      <style>{`@keyframes shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`}</style>
    </div>
  );
}
