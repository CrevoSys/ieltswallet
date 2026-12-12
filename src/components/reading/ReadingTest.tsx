"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BookA, CheckCheck, ChevronLeft, Eraser, Lightbulb, Presentation } from "lucide-react";
import { groupIds, type Answers } from "@/types/listening";
import type { ReadingTest as Test } from "@/types/reading";
import { grade, lastResultKey, READING_BANDS } from "@/lib/ielts/listening";
import { cn } from "@/lib/utils";
import QuestionRenderer from "@/components/listening/QuestionRenderer";
import Results, { AnswerTable } from "@/components/listening/Results";
import Highlighter from "@/components/listening/Highlighter";
import TeacherBoard, { DrawLayer } from "@/components/listening/TeacherBoard";
import Passage from "./Passage";
import Dictionary from "./Dictionary";
import { AwayNotice, fmtClock, ModePicker, StartGate, useLeaveGuard, useSecondsLeft, type Mode } from "@/components/listening/ExamMode";

const EXAM_MS = 60 * 60 * 1000;

const answered = (v: Answers[string] | undefined) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" && v.trim() !== "");

const toggle = (on: boolean) =>
  cn(
    "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors",
    on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted",
  );

// Passage on the left, questions on the right (stacked on small screens). Same storage pattern as ListeningTest.
export default function ReadingTest({ test }: { test: Test }) {
  const storageKey = `reading:cambridge-${test.book}:test-${test.test}`;
  const [answers, setAnswers] = useState<Answers>({});
  const [loaded, setLoaded] = useState(false);
  const [idx, setIdx] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const [checking, setChecking] = useState(false);
  const [dictionary, setDictionary] = useState(false);
  const [teacher, setTeacher] = useState(false);
  // Bumping this remounts the highlight area, which drops every highlight mark.
  const [hlReset, setHlReset] = useState(0);
  const [hasHighlights, setHasHighlights] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof grade> | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "guest" | "error" | null>(null);
  const scope = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  // Exam mode: when the 60 minutes run out (set when the countdown finishes).
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const exam = mode === "exam";
  const { away, modal: leaveModal } = useLeaveGuard(exam && endsAt !== null && !result);

  // Study mode picks up saved answers; exam mode always starts empty and is never saved.
  const pick = (m: Mode) => {
    setMode(m);
    setAnswers({});
    setDictionary(false);
    setTeacher(false);
    setShowAnswers(false);
    setChecking(false);
    setIdx(0);
    if (m === "exam") return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setAnswers(JSON.parse(saved) as Answers);
      const savedPart = Number(localStorage.getItem(`${storageKey}:part`));
      if (savedPart > 0 && savedPart < test.parts.length) setIdx(savedPart);
    } catch {
      // corrupt or blocked storage: start empty
    }
  };

  // After mount, so server and client render the same first frame.
  useEffect(() => setLoaded(true), []);

  useEffect(() => {
    if (!loaded || mode !== "study") return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      // storage full/blocked: answers still live in memory
    }
  }, [answers, loaded, mode, storageKey]);

  const part = test.parts[idx];
  const last = idx === test.parts.length - 1;
  // Correct answers of this passage, for the "Show answers" badges.
  const keyText = useMemo(
    () => Object.fromEntries(grade({ parts: [part] }, {}).results.map((r) => [r.id, r.correct])),
    [part],
  );
  const go = (i: number) => {
    setIdx(i);
    if (!exam)
      try {
        localStorage.setItem(`${storageKey}:part`, String(i));
      } catch {
        // storage blocked: reload just starts at Passage 1
      }
    setShowAnswers(false);
    setChecking(false);
    setHasHighlights(false);
    window.scrollTo({ top: 0 });
  };
  const setAnswer = (id: number | string, value: string | string[]) => setAnswers((a) => ({ ...a, [id]: value }));
  const doneIn = (i: number) => test.parts[i].groups.flatMap(groupIds).filter((id) => answered(answers[id])).length;
  const totalIn = (i: number) => test.parts[i].groups.flatMap(groupIds).length;
  const partCheck = checking ? grade({ parts: [part] }, answers, READING_BANDS) : null;

  // force: the exam clock ran out, so no "unanswered" prompt.
  const submit = (force = false) => {
    const unanswered = 40 - test.parts.reduce((n, _, i) => n + doneIn(i), 0);
    if (!force && unanswered > 0 && !window.confirm(`${unanswered} question(s) unanswered. Submit anyway?`)) return;
    const r = grade(test, answers, READING_BANDS);
    setResult(r);
    try {
      localStorage.setItem(lastResultKey(test.book, test.test, "reading"), JSON.stringify({ score: r.score, band: r.band }));
    } catch {
      // storage blocked: the result still shows, it just won't appear in the book list
    }
    setSaveStatus("saving");
    fetch("/api/reading/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ book: test.book, test: test.test, answers }),
    })
      .then((res) => setSaveStatus(res.ok ? "saved" : res.status === 401 ? "guest" : "error"))
      .catch(() => setSaveStatus("error"));
    window.scrollTo({ top: 0 });
  };
  const retry = () => {
    setSaveStatus(null);
    setAnswers({});
    setResult(null);
    setMode(null);
    setEndsAt(null);
    go(0);
  };
  const left = useSecondsLeft(result ? null : endsAt, () => submit(true));

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/reading" aria-label="Back to tests" className="text-muted-foreground hover:text-primary">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="flex-1 text-base font-black sm:text-lg">
            Cambridge IELTS {test.book} – Reading Test {test.test}
          </h1>
          {exam && !result && <AwayNotice count={away} />}
          {exam && left !== null && !result && (
            <span
              role="timer"
              aria-label="Time left"
              className={cn(
                "rounded-md px-2.5 py-1 text-sm font-black tabular-nums",
                left <= 600 ? "bg-red-600 text-white" : "bg-muted text-foreground",
              )}
            >
              {fmtClock(left)} left
            </span>
          )}
          {!result && !exam && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDictionary((v) => !v)}
                aria-pressed={dictionary}
                title="Click any word to see its meaning"
                className={toggle(dictionary)}
              >
                <BookA className="h-4 w-4" />
                Dictionary {dictionary ? "on" : "off"}
              </button>
              <button type="button" onClick={() => setTeacher((v) => !v)} aria-pressed={teacher} className={toggle(teacher)}>
                <Presentation className="h-4 w-4" />
                Teacher Mode
              </button>
              {hasHighlights && (
                <button
                  type="button"
                  onClick={() => {
                    setHlReset((n) => n + 1);
                    setHasHighlights(false);
                  }}
                  className={toggle(false)}
                >
                  <Eraser className="h-4 w-4" />
                  Clear highlights
                </button>
              )}
              <button type="button" onClick={() => setChecking((v) => !v)} aria-expanded={checking} aria-controls="part-check" className={toggle(checking)}>
                <CheckCheck className="h-4 w-4" />
                {checking ? "Hide check" : "Check answers"}
              </button>
            </div>
          )}
        </div>
      </header>

      {result ? (
        <main className="mx-auto max-w-5xl px-4 py-6">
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
                  guest: "Log in to save this result to your account and track book progress.",
                  error: "Couldn't save your result. It's still shown here; try submitting again later.",
                }[saveStatus]
              }
            </p>
          )}
          <Results {...result} onRetry={retry} />
        </main>
      ) : (
        <main ref={scope}>
          <TeacherBoard key={idx} active={teacher} onClose={() => setTeacher(false)}>
          <Highlighter
            key={`${idx}-${hlReset}`}
            onMarksChange={setHasHighlights}
            className="grid lg:h-[calc(100vh-7.5rem)] lg:grid-cols-2"
          >
            <section
              aria-label={`Reading passage ${part.part}`}
              data-answers={showAnswers || undefined}
              className="group/passage border-border px-4 py-6 sm:px-8 lg:overflow-y-auto lg:border-r"
            >
              <DrawLayer id="passage">
              <div data-no-highlight className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  Reading passage {part.part}
                </h2>
                {!exam && (
                <button
                  type="button"
                  onClick={() => setShowAnswers((v) => !v)}
                  aria-pressed={showAnswers}
                  title="Show where each answer is in the passage"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold transition-colors",
                    showAnswers ? "border-amber-500 bg-amber-400 text-amber-950" : "border-border bg-background hover:bg-muted",
                  )}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {showAnswers ? "Hide answers" : "Show answers"}
                </button>
                )}
              </div>
              <Passage part={part} keyText={keyText} />
              </DrawLayer>
            </section>
            <section aria-label="Questions" className="min-w-0 px-4 py-6 text-[15px] leading-relaxed sm:px-8 lg:overflow-y-auto">
              <DrawLayer id="questions" className="space-y-10">
              {part.groups.map((g, i) => (
                <QuestionRenderer key={i} group={g} answers={answers} onChange={setAnswer} />
              ))}
              {partCheck && (
                <section id="part-check" data-no-highlight aria-label={`Passage ${part.part} answers`} className="space-y-3">
                  <p className="font-bold">
                    {partCheck.score}/{partCheck.results.length} correct in Passage {part.part}
                  </p>
                  <AnswerTable results={partCheck.results} />
                </section>
              )}
              </DrawLayer>
            </section>
          </Highlighter>
          </TeacherBoard>
          <Dictionary on={dictionary} scope={scope} />
        </main>
      )}

      {!result && (
        <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur">
          <div className="flex items-center gap-2 px-4 py-3">
            <nav aria-label="Passages" className="flex flex-1 flex-wrap gap-1">
              {test.parts.map((p, i) => (
                <button
                  key={p.part}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === idx ? "step" : undefined}
                  className={cn(
                    "rounded-md border px-2.5 py-1.5 text-xs font-bold",
                    i === idx ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted",
                  )}
                >
                  Part {p.part}
                  <span className="ml-1 font-semibold opacity-70">
                    {doneIn(i)}/{totalIn(i)}
                  </span>
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => go(idx - 1)}
              disabled={idx === 0}
              className="rounded-lg border border-border px-4 py-2 text-sm font-bold hover:bg-muted disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={last ? () => submit() : () => go(idx + 1)}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-bold text-primary-foreground hover:opacity-90"
            >
              {last ? "Submit" : "Next"}
            </button>
          </div>
        </footer>
      )}

      {!result && mode === null && (
        <ModePicker
          title={`Cambridge IELTS ${test.book} – Reading Test ${test.test}`}
          back="/reading"
          study={[
            "Show where each answer is in the passage",
            "Dictionary mode: click any word for its meaning",
            "Check your answers passage by passage",
            "Teacher Mode for drawing on the page",
          ]}
          exam={["60 minutes for all three passages, then it is marked automatically", "No dictionary, answer locations or answer checks", "Leaving the page cancels the test"]}
          onPick={pick}
        />
      )}
      {!result && exam && endsAt === null && (
        <StartGate text="You have 60 minutes for all three passages. When time is up, your answers are marked automatically." onStart={() => setEndsAt(Date.now() + EXAM_MS)} />
      )}
      {leaveModal}
    </div>
  );
}
