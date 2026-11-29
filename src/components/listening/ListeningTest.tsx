"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCheck,
  ChevronLeft,
  Eraser,
  ChevronUp,
  FileText,
} from "lucide-react";
import {
  groupIds,
  isKnown,
  type Answers,
  type ListeningTest as Test,
} from "@/types/listening";
import { grade, lastResultKey } from "@/lib/ielts/listening";
import { cn } from "@/lib/utils";
import QuestionRenderer from "./QuestionRenderer";
import AudioPlayer from "./AudioPlayer";
import Results, { AnswerTable } from "./Results";
import Highlighter from "./Highlighter";

const answered = (v: Answers[string] | undefined) =>
  typeof v === "string" && v.trim() !== "";

function TranscriptPanel({ transcript }: { transcript: string }) {
  return (
    <section
      id="part-transcript"
      data-no-highlight
      aria-label="Audio transcript"
      className="rounded-lg border border-border bg-muted/40 p-4 sm:p-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-10rem)] lg:self-start lg:overflow-y-auto"
    >
      <div className="space-y-2.5 text-sm leading-relaxed text-foreground/90">
        {transcript.split("\n").map((line, i) => {
          const trimmed = line.trim();
          if (!trimmed) return null;
          const match = trimmed.match(/^([A-Z][A-Z\s]{1,20}):\s*(.+)$/);
          if (!match) {
            return (
              <h3 key={i} className="text-base font-bold text-foreground">
                {trimmed}
              </h3>
            );
          }
          return (
            <p key={i}>
              <span className="mr-2 inline-block rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-primary">
                {match[1]}
              </span>
              <span>{match[2]}</span>
            </p>
          );
        })}
      </div>
    </section>
  );
}

export default function ListeningTest({ test }: { test: Test }) {
  const storageKey = `listening:cambridge-${test.book}:test-${test.test}`;
  const [answers, setAnswers] = useState<Answers>({});
  const [loaded, setLoaded] = useState(false);
  const [idx, setIdx] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [checking, setChecking] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [clearPick, setClearPick] = useState({
    highlights: false,
    answers: false,
  });
  // Bumping this remounts the question area, which drops every highlight mark.
  const [hlReset, setHlReset] = useState(0);
  const [hasHighlights, setHasHighlights] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof grade> | null>(null);

  // Read after mount (not in useState) so server and client render the same first frame.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setAnswers(JSON.parse(saved) as Answers);
      const savedPart = Number(localStorage.getItem(`${storageKey}:part`));
      if (savedPart > 0 && savedPart < test.parts.length) setIdx(savedPart);
    } catch {
      // corrupt or blocked storage: start empty
    }
    setLoaded(true);
  }, [storageKey, test.parts.length]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      // storage full/blocked: answers still live in memory
    }
  }, [answers, loaded, storageKey]);

  const part = test.parts[idx];
  const last = idx === test.parts.length - 1;
  const go = (i: number) => {
    setIdx(i);
    try {
      localStorage.setItem(`${storageKey}:part`, String(i));
    } catch {
      // storage blocked: reload just starts at Part 1
    }
    setShowTranscript(false);
    setChecking(false);
    setHasHighlights(false);
    window.scrollTo({ top: 0 });
  };
  const setAnswer = (id: number | string, value: string | string[]) =>
    setAnswers((a) => ({ ...a, [id]: value }));
  // A checkbox group counts one per letter picked.
  const doneIn = (i: number) =>
    test.parts[i].groups.reduce((n, g) => {
      if (isKnown(g) && g.type === "checkbox") {
        const v = answers[g.ids[0]];
        return n + (Array.isArray(v) ? Math.min(v.length, g.ids.length) : 0);
      }
      return n + groupIds(g).filter((id) => answered(answers[id])).length;
    }, 0);
  const totalIn = (i: number) => test.parts[i].groups.flatMap(groupIds).length;
  const canCheck = doneIn(idx) > 0;
  const hasAnswers = Object.values(answers).some((v) =>
    Array.isArray(v) ? v.length > 0 : answered(v),
  );
  const partCheck =
    checking && canCheck ? grade({ ...test, parts: [part] }, answers) : null;

  const submit = () => {
    const unanswered = 40 - test.parts.reduce((n, _, i) => n + doneIn(i), 0);
    if (
      unanswered > 0 &&
      !window.confirm(`${unanswered} question(s) unanswered. Submit anyway?`)
    )
      return;
    const r = grade(test, answers);
    setResult(r);
    try {
      localStorage.setItem(
        lastResultKey(test.book, test.test),
        JSON.stringify({ score: r.score, band: r.band }),
      );
    } catch {
      // storage blocked: the result still shows, it just won't appear in the book list
    }
    window.scrollTo({ top: 0 });
  };
  const clear = () => {
    if (clearPick.highlights) {
      setHlReset((n) => n + 1);
      setHasHighlights(false);
    }
    if (clearPick.answers) {
      setAnswers({});
      setChecking(false);
    }
    setClearOpen(false);
    setClearPick({ highlights: false, answers: false });
  };
  const retry = () => {
    setAnswers({});
    setResult(null);
    go(0);
  };

  return (
    <div className="min-h-screen bg-background pb-32 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div
          className={cn(
            "mx-auto flex items-center gap-3 px-4 py-3",
            showTranscript ? "max-w-none" : "max-w-5xl",
          )}
        >
          <Link
            href="/listening"
            aria-label="Back to tests"
            className="text-muted-foreground hover:text-primary"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="flex-1 text-base font-black sm:text-lg">
            Cambridge IELTS {test.book} – Test {test.test}
          </h1>
        </div>
      </header>

      <main
        className={cn(
          "mx-auto px-4 py-6",
          showTranscript ? "max-w-none" : "max-w-5xl",
        )}
      >
        {result ? (
          <Results {...result} onRetry={retry} />
        ) : (
          <>
            <article
              className={cn(
                showTranscript
                  ? "py-2"
                  : "rounded-lg border border-border bg-card p-4 shadow-sm sm:p-8",
              )}
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-black tracking-wide">
                  PART {part.part}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(hasAnswers || hasHighlights) && (
                    <div
                      className="relative"
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget))
                          setClearOpen(false);
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setClearOpen((v) => !v)}
                        aria-expanded={clearOpen}
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:bg-muted"
                      >
                        <Eraser className="h-4 w-4" />
                        Clear
                      </button>
                      {clearOpen && (
                        <div className="absolute right-0 top-full z-40 mt-2 w-56 space-y-2 rounded-lg border border-border bg-card p-3 text-sm shadow-lg">
                          {(
                            [
                              ["highlights", "Clear highlights"],
                              ["answers", "Clear all answers"],
                            ] as const
                          ).map(([k, label]) => (
                            <label
                              key={k}
                              className="flex cursor-pointer items-center gap-2 font-semibold"
                            >
                              <input
                                type="checkbox"
                                checked={clearPick[k]}
                                onChange={(e) =>
                                  setClearPick((p) => ({
                                    ...p,
                                    [k]: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 accent-primary"
                              />
                              {label}
                            </label>
                          ))}
                          <button
                            type="button"
                            onClick={clear}
                            disabled={
                              !clearPick.highlights && !clearPick.answers
                            }
                            className="w-full rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90 disabled:opacity-40"
                          >
                            Clear
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  {canCheck && (
                    <button
                      type="button"
                      onClick={() => setChecking((v) => !v)}
                      aria-expanded={checking}
                      aria-controls="part-check"
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors",
                        checking
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-muted",
                      )}
                    >
                      <CheckCheck className="h-4 w-4" />
                      {checking ? "Hide Answers" : "Check Answers"}
                    </button>
                  )}
                  {part.transcript && (
                    <button
                      type="button"
                      onClick={() => setShowTranscript((v) => !v)}
                      aria-expanded={showTranscript}
                      aria-controls="part-transcript"
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors",
                        showTranscript
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-muted",
                      )}
                    >
                      {showTranscript ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <FileText className="h-4 w-4" />
                      )}
                      {showTranscript ? "Hide Transcript" : "Show Transcript"}
                    </button>
                  )}
                </div>
              </div>
              <Highlighter
                key={`${idx}-${hlReset}`}
                onMarksChange={setHasHighlights}
                className={cn(
                  showTranscript &&
                    part.transcript &&
                    "grid gap-6 lg:grid-cols-2",
                )}
              >
                {showTranscript && part.transcript && (
                  <TranscriptPanel transcript={part.transcript} />
                )}
                <div className="min-w-0 space-y-10 text-[15px] leading-relaxed">
                  {part.groups.map((g, i) => (
                    <QuestionRenderer
                      key={i}
                      group={g}
                      answers={answers}
                      onChange={setAnswer}
                    />
                  ))}
                  {partCheck && (
                    <section
                      id="part-check"
                      data-no-highlight
                      aria-label={`Part ${part.part} answers`}
                      className="space-y-3"
                    >
                      <p className="font-bold">
                        {partCheck.score}/{partCheck.results.length} correct in
                        Part {part.part}
                      </p>
                      <AnswerTable results={partCheck.results} />
                    </section>
                  )}
                </div>
              </Highlighter>
            </article>
            <div className="mt-6 flex justify-between">
              <button
                type="button"
                onClick={() => go(idx - 1)}
                disabled={idx === 0}
                className="rounded-lg border border-border px-5 py-2.5 font-bold hover:bg-muted disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={last ? submit : () => go(idx + 1)}
                className="rounded-lg bg-primary px-6 py-2.5 font-bold text-primary-foreground hover:opacity-90"
              >
                {last ? "Submit" : "Next"}
              </button>
            </div>
          </>
        )}
      </main>

      {!result && (
        <AudioPlayer
          book={test.book}
          test={test.test}
          part={part.part}
          audioUrl={part.audioUrl}
        >
          <nav aria-label="Parts" className="flex gap-1">
            {test.parts.map((p, i) => (
              <button
                key={p.part}
                type="button"
                onClick={() => go(i)}
                aria-current={i === idx ? "step" : undefined}
                className={cn(
                  "rounded-md border px-2.5 py-1.5 text-xs font-bold",
                  i === idx
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:bg-muted",
                )}
              >
                Part {p.part}
                <span className="ml-1 font-semibold opacity-70">
                  {doneIn(i)}/{totalIn(i)}
                </span>
              </button>
            ))}
          </nav>
        </AudioPlayer>
      )}
    </div>
  );
}
