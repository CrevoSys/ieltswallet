"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCheck,
  ChevronLeft,
  Eraser,
  ChevronUp,
  FileText,
  Presentation,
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
import Transcript from "./Transcript";
import TeacherBoard, { DrawLayer } from "./TeacherBoard";

const SPLIT_KEY = "listening:transcript-width";
const clampSplit = (v: number) => Math.min(75, Math.max(25, Math.round(v)));

const answered = (v: Answers[string] | undefined) =>
  typeof v === "string" && v.trim() !== "";

export default function ListeningTest({ test }: { test: Test }) {
  const storageKey = `listening:cambridge-${test.book}:test-${test.test}`;
  const [answers, setAnswers] = useState<Answers>({});
  const [loaded, setLoaded] = useState(false);
  const [idx, setIdx] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [teacher, setTeacher] = useState(false);
  // Transcript column width in % of the split view (lg screens); the rest goes to the questions.
  const [split, setSplit] = useState(50);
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
  const [saveStatus, setSaveStatus] = useState<
    "saving" | "saved" | "guest" | "error" | null
  >(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const seek = (t: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = t;
    a.play().catch(() => {});
  };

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
    const savedSplit = Number(localStorage.getItem(SPLIT_KEY));
    if (savedSplit) setSplit(clampSplit(savedSplit));
    setLoaded(true);
  }, [storageKey, test.parts.length]);

  const saveSplit = (v: number) => {
    const c = clampSplit(v);
    setSplit(c);
    try {
      localStorage.setItem(SPLIT_KEY, String(c));
    } catch {
      // storage blocked: width resets on reload
    }
  };
  const dragSplit = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.parentElement!.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) =>
      saveSplit(((ev.clientX - box.left) / box.width) * 100);
    const el = e.currentTarget;
    el.addEventListener("pointermove", move);
    el.addEventListener(
      "pointerup",
      () => el.removeEventListener("pointermove", move),
      { once: true },
    );
  };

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
    setTime(0);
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
    setSaveStatus("saving");
    fetch("/api/listening/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ book: test.book, test: test.test, answers }),
    })
      .then((res) =>
        setSaveStatus(
          res.ok ? "saved" : res.status === 401 ? "guest" : "error",
        ),
      )
      .catch(() => setSaveStatus("error"));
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
    setSaveStatus(null);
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
          <>
            {saveStatus && (
              <p
                role="status"
                className={cn(
                  "mb-4 rounded-lg border px-4 py-2 text-sm font-semibold",
                  saveStatus === "saved"
                    ? "border-green-600/30 bg-green-500/10 text-green-700 dark:text-green-400"
                    : saveStatus === "saving"
                      ? "border-border text-muted-foreground"
                      : "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
                )}
              >
                {
                  {
                    saving: "Saving your result…",
                    saved: "Result saved to your account.",
                    guest:
                      "Log in to save this result to your account and track book progress.",
                    error:
                      "Couldn't save your result. It's still shown here; try submitting again later.",
                  }[saveStatus]
                }
              </p>
            )}
            <Results {...result} onRetry={retry} />
          </>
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
                  <button
                    type="button"
                    onClick={() => setTeacher((v) => !v)}
                    aria-pressed={teacher}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors",
                      teacher
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted",
                    )}
                  >
                    <Presentation className="h-4 w-4" />
                    Teacher Mode
                  </button>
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
              <TeacherBoard
                key={idx}
                active={teacher}
                onClose={() => setTeacher(false)}
              >
                <DrawLayer>
                  <Highlighter
                    key={`${idx}-${hlReset}`}
                    onMarksChange={setHasHighlights}
                    className={cn(
                      showTranscript &&
                        part.transcript &&
                        "grid gap-6 lg:grid-cols-[var(--split)_auto_minmax(0,1fr)] lg:gap-0",
                    )}
                    style={{ "--split": `${split}%` } as React.CSSProperties}
                  >
                    {showTranscript && part.transcript && (
                      <>
                        <Transcript part={part} time={time} onSeek={seek} />
                        <div
                          role="separator"
                          aria-orientation="vertical"
                          aria-label="Resize transcript"
                          aria-valuenow={split}
                          aria-valuemin={25}
                          aria-valuemax={75}
                          tabIndex={0}
                          data-no-highlight
                          onPointerDown={dragSplit}
                          onDoubleClick={() => saveSplit(50)}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowLeft") saveSplit(split - 2);
                            else if (e.key === "ArrowRight")
                              saveSplit(split + 2);
                            else return;
                            e.preventDefault();
                          }}
                          className="group hidden w-4 cursor-col-resize touch-none select-none justify-center focus:outline-none lg:flex"
                        >
                          {/* invisible handle beside the transcript's scrollbar; the line shows only for keyboard focus */}
                          <div className="w-0.5 rounded-full group-focus-visible:bg-primary" />
                        </div>
                      </>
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
                            {partCheck.score}/{partCheck.results.length} correct
                            in Part {part.part}
                          </p>
                          <AnswerTable results={partCheck.results} />
                        </section>
                      )}
                    </div>
                  </Highlighter>
                </DrawLayer>
              </TeacherBoard>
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
          audioRef={audioRef}
          onTime={setTime}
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
