"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Headphones, Play } from "lucide-react";
import { BOOKS, TESTS } from "@/types/listening";
import { lastResultKey, type BookProgress } from "@/lib/ielts/listening";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const LATEST = Math.max(...BOOKS);

type Last = { score: number; band: number };

// Written by the test page on submit.
function readLast(book: number, test: number): Last | null {
  try {
    const v = JSON.parse(localStorage.getItem(lastResultKey(book, test)) ?? "null") as Last | null;
    return v && typeof v.band === "number" && typeof v.score === "number" ? v : null;
  } catch {
    return null;
  }
}

// Cambridge 21 → 10, three per row. Clicking a book opens a modal with its four tests and each test's last band.
export default function BookPicker() {
  const [book, setBook] = useState<number | null>(null);
  const [progress, setProgress] = useState<BookProgress>({});

  // Browser copy first (works for guests), then the account's saved results override it.
  useEffect(() => {
    const local: BookProgress = {};
    for (const b of BOOKS)
      for (const t of TESTS) {
        const last = readLast(b, t);
        if (last) (local[b] ??= {})[t] = last;
      }
    setProgress(local);
    fetch("/api/listening/progress")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { progress?: BookProgress } | null) => {
        const server = d?.progress;
        if (!server) return;
        setProgress((p) => {
          const merged = { ...p };
          for (const [b, tests] of Object.entries(server)) merged[Number(b)] = { ...merged[Number(b)], ...tests };
          return merged;
        });
      })
      .catch(() => {});
  }, []);
  const doneIn = (b: number) => Object.keys(progress[b] ?? {}).length;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[...BOOKS].reverse().map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBook(b)}
            aria-haspopup="dialog"
            className={cn(
              "group flex w-full items-center gap-5 rounded-2xl border border-border bg-card p-5 text-left shadow-sm",
              "transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-cta/50 hover:shadow-lg hover:shadow-cta/10 active:scale-[0.99]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
            )}
          >
            {/* The book number is the card's picture. */}
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-cta/10 text-4xl font-black tabular-nums tracking-tight text-cta transition-colors duration-200 group-hover:bg-cta group-hover:text-white">
              {b}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Listening</span>
                {b === LATEST && (
                  <span className="rounded-full bg-cta/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cta">Latest</span>
                )}
              </span>
              <span className="mt-1 block text-xl font-extrabold leading-snug text-foreground">Cambridge IELTS {b}</span>
              <span className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap text-sm text-muted-foreground">
                <Headphones aria-hidden className="h-3.5 w-3.5 shrink-0" />4 tests · 40 Qs each
              </span>
              <span className="mt-2.5 flex items-center gap-2">
                <span
                  role="progressbar"
                  aria-label={`Cambridge ${b} progress`}
                  aria-valuemin={0}
                  aria-valuemax={TESTS.length}
                  aria-valuenow={doneIn(b)}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
                >
                  <span
                    className={cn("block h-full rounded-full transition-[width]", doneIn(b) === TESTS.length ? "bg-green-600" : "bg-cta")}
                    style={{ width: `${(doneIn(b) / TESTS.length) * 100}%` }}
                  />
                </span>
                {doneIn(b) === TESTS.length ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700 dark:text-green-400">
                    <CheckCircle2 aria-hidden className="h-3.5 w-3.5" />
                    Completed
                  </span>
                ) : (
                  <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                    {doneIn(b)}/{TESTS.length}
                  </span>
                )}
              </span>
            </span>
            <span
              aria-hidden
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200 motion-reduce:transition-none",
                doneIn(b) === TESTS.length
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-border text-muted-foreground group-hover:border-cta group-hover:bg-cta group-hover:text-white",
              )}
            >
              {doneIn(b) === TESTS.length ? (
                <Check className="h-5 w-5" />
              ) : (
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              )}
            </span>
          </button>
        ))}
      </div>

      <Dialog open={book !== null} onOpenChange={(o) => !o && setBook(null)}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          {book !== null && (
            <>
              <div className="flex items-center gap-4 border-b border-border bg-cta/5 p-6 pr-12">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-cta text-3xl font-black tabular-nums text-white shadow-md shadow-cta/30">
                  {book}
                </span>
                <div className="min-w-0">
                  <DialogTitle className="text-2xl font-extrabold">Cambridge IELTS {book}</DialogTitle>
                  <DialogDescription className="mt-1.5">Choose a listening test · 4 parts · 40 questions · about 30 min</DialogDescription>
                </div>
              </div>

              <ul className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-2">
                {TESTS.map((t) => {
                  const last = progress[book]?.[t];
                  return (
                    <li key={t}>
                      <Link
                        href={`/listening/${book}/${t}`}
                        className={cn(
                          "group/t flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4",
                          "transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-cta hover:shadow-lg hover:shadow-cta/10 active:scale-[0.98]",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
                        )}
                      >
                        <span className="flex items-center justify-between">
                          <span>
                            <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                              Test
                              {last && <CheckCircle2 aria-label="Completed" className="h-3.5 w-3.5 text-green-600" />}
                            </span>
                            <span className="block text-3xl font-black leading-none tabular-nums text-foreground">{t}</span>
                          </span>
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cta/10 text-cta transition-colors duration-200 group-hover/t:bg-cta group-hover/t:text-white">
                            <Play aria-hidden className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        </span>
                        <span className="flex items-center justify-between border-t border-border pt-3 text-sm">
                          <span className="text-muted-foreground">Previous band</span>
                          {last ? (
                            <span className="flex items-baseline gap-1.5">
                              <span className="text-xs tabular-nums text-muted-foreground">{last.score}/40</span>
                              <span className="rounded-full bg-cta px-2.5 py-0.5 text-sm font-bold tabular-nums text-white">{last.band.toFixed(1)}</span>
                            </span>
                          ) : (
                            <span className="font-semibold text-muted-foreground">—</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
