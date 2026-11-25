"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronLeft, Clock, Loader2 } from "lucide-react";
import { partNumbers } from "@/lib/listening/schema";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { useAudio, useTest } from "./TestProvider";
import AudioPlayer, { fmtTime } from "./AudioPlayer";
import QuestionGroupRenderer from "./QuestionGroupRenderer";

function useNow(active = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

function Timer() {
  const { startedAt, phase, reviewEndsAt } = useTest();
  const now = useNow();
  const review = phase === "review" && reviewEndsAt;
  const secs = review ? Math.max(0, (reviewEndsAt - now) / 1000) : (now - startedAt) / 1000;
  return (
    <div
      className={cn(
        "flex items-center gap-2 h-9 px-3 rounded-xl border text-sm font-black tabular-nums",
        review ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-border bg-card text-foreground"
      )}
      aria-label={review ? "Review time left" : "Time elapsed"}
    >
      <Clock className="w-4 h-4" />
      {review && <span className="hidden sm:inline font-bold">Review</span>}
      {fmtTime(Math.ceil(secs))}
    </div>
  );
}

function scrollToQuestion(n: number) {
  requestAnimationFrame(() => {
    const el = document.getElementById(`q-${n}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.querySelector<HTMLElement>("input, select")?.focus({ preventScroll: true });
  });
}

export default function TestPlayer() {
  const { test, mode, partIndex, goToPart, answered, unansweredCount, submit, phase, submitError } = useTest();
  const audio = useAudio();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const part = test.parts[partIndex];
  const practice = mode === "practice";
  const submitting = phase === "submitting";

  const changePart = (i: number) => {
    goToPart(i);
    document.getElementById("questions")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };

  const onSubmit = () => (unansweredCount > 0 ? setConfirmOpen(true) : submit());

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/listening"
              aria-label="Back to listening tests"
              className="w-9 h-9 shrink-0 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>
            <h1 className="truncate text-sm md:text-base font-black text-foreground">
              Cambridge {test.book} Listening Test {test.testNumber}
            </h1>
            <span className="hidden sm:inline rounded-full bg-muted px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              {mode}
            </span>
          </div>
          <Timer />
        </div>
      </header>

      {phase === "review" && (
        <div role="status" className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-sm font-bold text-amber-800 dark:text-amber-200">
          The recording has finished. Check your answers — they will be submitted automatically when the review time ends.
        </div>
      )}

      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Left: part heading, audio, audioscript */}
        <aside className="lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem-5rem)] lg:overflow-y-auto lg:border-r border-border">
          <div className="sticky top-14 lg:top-0 z-20 space-y-3 bg-background px-4 pt-5 pb-4 border-b border-border lg:border-0">
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">PART {part.partNumber}</h2>
            <AudioPlayer />
          </div>
          {practice && part.transcript && (
            <details className="group px-4 pb-6 lg:block">
              <summary className="flex cursor-pointer list-none items-center justify-between border-t border-border py-3 text-sm font-black text-foreground">
                Audioscript
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
              </summary>
              <div className="whitespace-pre-line text-[15px] leading-relaxed text-foreground">{part.transcript}</div>
            </details>
          )}
        </aside>

        {/* Right: questions */}
        <main id="questions" className="px-4 md:px-8 pt-6 pb-40 lg:h-[calc(100vh-3.5rem-5rem)] lg:overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-10">
            {part.groups.map((g, i) => (
              <QuestionGroupRenderer key={`${partIndex}-${i}`} group={g} />
            ))}
          </div>
        </main>
      </div>

      {/* Bottom bar: parts + question navigator */}
      <nav aria-label="Test navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center gap-2 px-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => changePart(partIndex - 1)}
            disabled={partIndex === 0}
            aria-label="Previous part"
            className="w-10 h-10 shrink-0 rounded-xl border border-border flex items-center justify-center text-foreground hover:bg-muted disabled:opacity-30"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex flex-1 items-center gap-1.5 min-w-max">
            {test.parts.map((p, i) => {
              const nums = partNumbers(p);
              const active = i === partIndex;
              const playingHere = !practice && audio.playing && audio.audioPart === i;
              return (
                <div
                  key={p.partNumber}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl border p-1 transition-colors",
                    active ? "border-foreground/80" : "border-border"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => changePart(i)}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "relative h-9 rounded-lg px-3 text-sm font-black whitespace-nowrap",
                      active ? "bg-foreground text-background" : "text-foreground hover:bg-muted"
                    )}
                  >
                    Part {p.partNumber}
                    {playingHere && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-background" aria-label="playing" />}
                  </button>
                  {active && (
                    <div className="flex items-center gap-1">
                      {nums.map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => scrollToQuestion(n)}
                          aria-label={`Question ${n}${answered(n) ? ", answered" : ""}`}
                          className={cn(
                            "w-8 h-8 rounded-md text-xs font-black tabular-nums transition-colors",
                            answered(n) ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => changePart(partIndex + 1)}
            disabled={partIndex === test.parts.length - 1}
            aria-label="Next part"
            className="w-10 h-10 shrink-0 rounded-xl border border-border flex items-center justify-center text-foreground hover:bg-muted disabled:opacity-30"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting}
            className="h-10 shrink-0 rounded-xl bg-emerald-600 px-5 text-xs font-black uppercase tracking-widest text-white hover:bg-emerald-700 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Submit
          </button>
        </div>
        {submitError && (
          <p role="alert" className="border-t border-red-500/30 bg-red-500/10 px-4 py-2 text-center text-sm font-semibold text-red-700 dark:text-red-300">
            {submitError}
          </p>
        )}
      </nav>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogTitle>Submit with unanswered questions?</DialogTitle>
          <DialogDescription>
            You have {unansweredCount} unanswered question{unansweredCount === 1 ? "" : "s"}. You can&apos;t change your answers after submitting.
          </DialogDescription>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="h-10 rounded-xl border border-border px-4 text-sm font-bold text-foreground hover:bg-muted"
            >
              Keep working
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(false);
                submit();
              }}
              className="h-10 rounded-xl bg-emerald-600 px-4 text-sm font-black text-white hover:bg-emerald-700"
            >
              Submit anyway
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
