"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Check, Headphones, Play } from "lucide-react";
import { BOOK_YEAR, BOOKS, READING_BOOKS, TESTS } from "@/types/listening";
import { lastResultKey, type BookProgress, type Module } from "@/lib/ielts/listening";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const LATEST = Math.max(...BOOKS);

type Last = { score: number; band: number };

// Written by the test page on submit.
function readLast(book: number, test: number, module: Module): Last | null {
  try {
    const v = JSON.parse(localStorage.getItem(lastResultKey(book, test, module)) ?? "null") as Last | null;
    return v && typeof v.band === "number" && typeof v.score === "number" ? v : null;
  } catch {
    return null;
  }
}

// Cambridge 21 → 10 (reading → 1), three per row. Clicking a book opens a modal with its four tests and each test's last band.
export default function BookPicker({ module = "listening" }: { module?: Module }) {
  const Icon = module === "reading" ? BookOpen : Headphones;
  const books = module === "reading" ? READING_BOOKS : BOOKS;
  const [book, setBook] = useState<number | null>(null);
  const [progress, setProgress] = useState<BookProgress>({});

  // Browser copy first (works for guests), then the account's saved results override it.
  useEffect(() => {
    const local: BookProgress = {};
    for (const b of books)
      for (const t of TESTS) {
        const last = readLast(b, t, module);
        if (last) (local[b] ??= {})[t] = last;
      }
    setProgress(local);
    fetch(`/api/listening/progress?module=${module}`)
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
  }, [module, books]);
  const doneIn = (b: number) => Object.keys(progress[b] ?? {}).length;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[...books].reverse().map((b) => {
          const done = doneIn(b);
          const complete = done === TESTS.length;
          return (
            <button
              key={b}
              type="button"
              onClick={() => setBook(b)}
              aria-haspopup="dialog"
              aria-label={`Cambridge IELTS ${b} (${BOOK_YEAR[b]}), ${done} of ${TESTS.length} tests done`}
              className={cn(
                "group relative isolate flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left",
                "transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-cta hover:shadow-lg hover:shadow-cta/10 active:translate-y-0 active:scale-[0.99]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:transition-none",
                "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              )}
            >
              {/* Faint module icon behind the content (isolate keeps -z-10 above the card background). */}
              <Icon
                aria-hidden
                strokeWidth={1.25}
                className="pointer-events-none absolute -bottom-6 -right-6 -z-10 h-44 w-44 -rotate-12 text-cta opacity-[0.07] transition-[transform,opacity] duration-500 ease-out group-hover:rotate-0 group-hover:scale-105 group-hover:opacity-[0.14] motion-reduce:transition-none"
              />
              {/* Book spine down the left edge. */}
              <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-cta/70 transition-colors duration-200 group-hover:bg-cta" />

              {/* The cover: series label, year, and the book number. */}
              <span className="block bg-gradient-to-br from-cta/[0.12] via-cta/[0.04] to-transparent px-6 pt-5 pb-6 pl-8">
                <span className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Cambridge IELTS</span>
                  <span className="flex items-center gap-1.5">
                    {b === LATEST && <span className="rounded-full bg-cta px-2.5 py-0.5 text-xs font-semibold text-white">Latest</span>}
                    <span className="flex items-center gap-1 rounded-full border border-border bg-background/80 px-2.5 py-0.5 text-xs font-medium tabular-nums text-foreground">
                      <CalendarDays aria-hidden className="h-3 w-3 text-cta" />
                      {BOOK_YEAR[b]}
                    </span>
                  </span>
                </span>
                <span aria-hidden className="mt-5 block font-coolvetica text-8xl leading-[0.8] tabular-nums text-cta">
                  {b}
                </span>
              </span>

              <span className="block px-6 pb-6 pl-8">
                <span className="mt-4 block text-lg font-bold leading-snug text-foreground">Cambridge IELTS {b}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Icon aria-hidden className="h-3.5 w-3.5 shrink-0" />4 {module} tests · Academic · {BOOK_YEAR[b]}
                </span>

                <span className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                  {/* One segment per test: shows which tests are done, not just how many. */}
                  <span aria-hidden className="grid flex-1 grid-cols-4 gap-1.5">
                    {TESTS.map((t) => (
                      <span key={t} className={cn("h-1.5 rounded-full", progress[b]?.[t] ? "bg-cta" : "bg-muted")} />
                    ))}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums text-muted-foreground">
                    {complete ? (
                      <>
                        <Check aria-hidden className="h-3.5 w-3.5 text-cta" />
                        All done
                      </>
                    ) : (
                      `${done} of ${TESTS.length} done`
                    )}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-cta motion-reduce:transition-none"
                  />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <Dialog open={book !== null} onOpenChange={(o) => !o && setBook(null)}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
          {book !== null && (
            <>
              <div className="flex items-end gap-5 border-b border-border px-6 pt-7 pb-6 pr-12">
                <span aria-hidden className="font-coolvetica text-7xl leading-[0.8] tabular-nums text-cta">
                  {book}
                </span>
                <div className="min-w-0">
                  <DialogTitle className="text-xl font-bold leading-snug">
                    Cambridge IELTS {book} <span className="font-normal text-muted-foreground">({BOOK_YEAR[book]})</span>
                  </DialogTitle>
                  <DialogDescription className="mt-1">{module === "reading" ? "Each test has 3 passages and 40 questions, 60 minutes." : "Each test has 4 parts and 40 questions, about 30 minutes."}</DialogDescription>
                </div>
              </div>

              {/* Rows, not tiles: the dialog is already the surface, and bands compare down one column. */}
              <ul className="divide-y divide-border">
                {TESTS.map((t) => {
                  const last = progress[book]?.[t];
                  return (
                    <li key={t}>
                      <Link
                        href={`/${module}/${book}/${t}`}
                        aria-label={`Start Cambridge ${book} Test ${t}${last ? `, last band ${last.band.toFixed(1)}` : ""}`}
                        className={cn(
                          "group/t flex items-center gap-4 px-6 py-4",
                          "transition-colors duration-150 hover:bg-muted/60 active:bg-muted",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cta focus-visible:transition-none motion-reduce:transition-none"
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-bold text-foreground">Test {t}</span>
                          <span className="mt-0.5 block text-sm tabular-nums text-muted-foreground">
                            {last ? `${last.score} of 40 correct` : "Not taken yet"}
                          </span>
                        </span>
                        {last && (
                          <span className="flex shrink-0 items-baseline gap-1.5">
                            <span className="text-xs text-muted-foreground">Band</span>
                            <span className="font-coolvetica text-3xl leading-none tabular-nums text-cta">{last.band.toFixed(1)}</span>
                          </span>
                        )}
                        <span
                          aria-hidden
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-150 group-hover/t:border-cta group-hover/t:bg-cta group-hover/t:text-white motion-reduce:transition-none"
                        >
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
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
