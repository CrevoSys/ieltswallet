"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { RotateCcw, HelpCircle, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import TypingOnboarding from "@/components/typing/TypingOnboarding";
import { passages, sections, drillLevels } from "./passages";

const wordCountFilters = [25, 50, 75, 100];
const timeFilters = [30, 60, 120, 300];
// IELTS answers: 13 minutes by default; 0 means no limit.
const examTimeFilters = [600, 780, 1200, 0];
const formatLimit = (t: number) => (t === 0 ? "None" : t < 60 ? `${t}s` : `${t / 60}m`);

const formatTime = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;
};

// Shared look for sidebar items: selected ones are filled with the brand orange.
const chip = (active: boolean) =>
  cn(
    "transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta/40 active:scale-[0.98]",
    active
      ? "bg-cta text-white shadow-sm shadow-cta/25"
      : "text-muted-foreground hover:text-foreground hover:bg-background/60"
  );

function SidebarLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{children}</p>;
}

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format = (v) => String(v),
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (v: T) => void;
  format?: (v: T) => string;
}) {
  return (
    <div role="group" aria-label={label}>
      <SidebarLabel>{label}</SidebarLabel>
      <div className="grid grid-flow-col auto-cols-fr gap-0.5 rounded-xl bg-cta/10 p-1 ring-1 ring-cta/15">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={cn(
              "min-h-9 rounded-lg text-sm font-medium tabular-nums",
              chip(value === o),
              value !== o && "text-cta/80 hover:bg-cta/10 hover:text-cta"
            )}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TypingPracticePage() {
  const [selectedDifficulty, setSelectedDifficulty] = useState("Intermediate");
  const [selectedWordCount, setSelectedWordCount] = useState(75);
  const [selectedTime, setSelectedTime] = useState(60);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("typing-onboarding-completed")) setIsOnboardingOpen(true);
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem("typing-onboarding-completed", "true");
    setIsOnboardingOpen(false);
  };

  const filteredPassages = useMemo(
    () => passages.filter((p) => p.difficulty === selectedDifficulty),
    [selectedDifficulty]
  );

  const [currentPassage, setCurrentPassage] = useState(filteredPassages[0] || passages[0]);
  const [userInput, setUserInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [mistakes, setMistakes] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const targetContent = useMemo(
    () =>
      drillLevels.includes(currentPassage.difficulty)
        ? currentPassage.content.split(" ").slice(0, selectedWordCount).join(" ")
        : currentPassage.content,
    [currentPassage, selectedWordCount]
  );
  const isExam = !drillLevels.includes(selectedDifficulty);

  // Stable identity so the difficulty effect below doesn't re-fire on every passage change.
  const resetPractice = useCallback((passage?: (typeof passages)[number]) => {
    setUserInput("");
    setStartTime(null);
    setEndTime(null);
    setWpm(0);
    setAccuracy(100);
    setMistakes(0);
    setIsFinished(false);
    setIsStarted(false);
    if (passage) setCurrentPassage(passage);
    setTimeout(() => inputRef.current?.focus(), 10);
  }, []);

  useEffect(() => {
    if (filteredPassages.length > 0) resetPractice(filteredPassages[0]);
  }, [filteredPassages, resetPractice]);

  const calculateStats = useCallback(() => {
    if (!startTime) return;
    const timeElapsed = Date.now() - startTime;

    if (selectedTime > 0 && timeElapsed >= selectedTime * 1000) {
      setIsFinished(true);
      setEndTime(startTime + selectedTime * 1000);
      return;
    }

    let m = 0;
    for (let i = 0; i < userInput.length; i++) if (userInput[i] !== targetContent[i]) m++;

    setWpm(Math.round(userInput.length / 5 / (timeElapsed / 60000)) || 0);
    setAccuracy(userInput.length > 0 ? Math.round(((userInput.length - m) / userInput.length) * 100) : 100);
    setMistakes(m);
  }, [userInput, startTime, targetContent, selectedTime]);

  useEffect(() => {
    if (isStarted && !isFinished) timerRef.current = setInterval(calculateStats, 1000);
    else if (timerRef.current) clearInterval(timerRef.current);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isFinished, calculateStats]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (isFinished) return;

    if (!isStarted && value.length > 0) {
      setIsStarted(true);
      setStartTime(Date.now());
    }

    if (value.length <= targetContent.length) {
      setUserInput(value);
      let m = 0;
      for (let i = 0; i < value.length; i++) if (value[i] !== targetContent[i]) m++;
      setMistakes(m);

      if (value === targetContent) {
        calculateStats();
        setIsFinished(true);
        setEndTime(Date.now());
      }
    }
  };

  const rawElapsed = startTime ? (endTime || Date.now()) - startTime : 0;
  const elapsed = selectedTime > 0 ? Math.min(rawElapsed, selectedTime * 1000) : rawElapsed;
  const progress = Math.round((userInput.length / targetContent.length) * 100);

  const stats: { label: string; value: React.ReactNode; alert?: boolean }[] = [
    { label: "Speed", value: <>{wpm}<span className="ml-1 text-base font-normal text-muted-foreground">wpm</span></> },
    { label: "Accuracy", value: <>{accuracy}<span className="text-base font-normal text-muted-foreground">%</span></> },
    { label: "Mistakes", value: mistakes, alert: mistakes > 0 },
    {
      label: "Time",
      value: (
        <>
          {formatTime(elapsed)}
          {selectedTime > 0 && (
            <span className="text-base font-normal text-muted-foreground"> / {formatTime(selectedTime * 1000)}</span>
          )}
        </>
      ),
    },
  ];

  const card =
    "rounded-3xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04),0_16px_40px_-20px_rgb(0_0_0/0.14)] dark:shadow-none";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="flex flex-1 flex-col lg:pl-[19rem]">
        {/* Fixed on desktop, starting below the floating navbar; its own list scrolls inside. */}
        <aside className="shrink-0 border-b border-border bg-muted/40 lg:fixed lg:top-24 lg:bottom-4 lg:left-4 lg:z-30 lg:w-72 lg:rounded-2xl lg:border lg:bg-card lg:shadow-sm">
          <div className="flex flex-col gap-7 px-5 pt-8 pb-8 lg:h-full lg:overflow-y-auto lg:px-5 lg:pt-6 lg:pb-5">
            {sections.map((section) => (
              <div key={section.title}>
                <SidebarLabel>{section.title}</SidebarLabel>
                <div className="space-y-1" role="group" aria-label={section.title}>
                  {section.levels.map((level) => (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={selectedDifficulty === level}
                      onClick={() => {
                        setSelectedDifficulty(level);
                        const drill = drillLevels.includes(level);
                        const opts = drill ? timeFilters : examTimeFilters;
                        if (!opts.includes(selectedTime)) setSelectedTime(drill ? 60 : 780);
                      }}
                      className={cn(
                        "flex w-full min-h-10 items-center justify-between gap-2 rounded-xl px-3.5 text-left text-sm font-medium",
                        chip(selectedDifficulty === level)
                      )}
                    >
                      {level}
                      <span className="text-xs tabular-nums opacity-70">
                        {passages.filter((p) => p.difficulty === level).length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {!isExam && (
            <Segmented
              label="Words"
              options={wordCountFilters}
              value={selectedWordCount}
              onChange={(c) => {
                setSelectedWordCount(c);
                resetPractice();
              }}
            />
            )}
            <Segmented
              label="Time limit"
              options={isExam ? examTimeFilters : timeFilters}
              value={selectedTime}
              format={formatLimit}
              onChange={(t) => {
                setSelectedTime(t);
                resetPractice();
              }}
            />

            <div>
              <SidebarLabel>{isExam ? "Questions" : "Passages"}</SidebarLabel>
              <nav className="space-y-1" aria-label="Passages">
                {filteredPassages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => resetPractice(p)}
                    aria-current={currentPassage.id === p.id}
                    className={cn("w-full min-h-10 rounded-xl px-3.5 py-2.5 text-left", chip(currentPassage.id === p.id))}
                  >
                    <span className="block text-sm font-medium">{p.title}</span>
                    <span className="mt-0.5 block text-xs opacity-70">{p.category}</span>
                  </button>
                ))}
              </nav>
            </div>

            <button
              type="button"
              onClick={() => setIsOnboardingOpen(true)}
              className="mt-auto inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <HelpCircle className="h-4 w-4" />
              How it works
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 pt-8 pb-16 md:px-10 lg:px-12 lg:pt-4">
          <div className="max-w-5xl">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  {currentPassage.category} · {currentPassage.difficulty} · {targetContent.split(/\s+/).length} words
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                  {currentPassage.title}
                </h1>
              </div>
              <Link
                href="/typing-practice/learn"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-cta/40 bg-cta/10 px-3.5 text-sm font-medium text-cta transition-colors hover:bg-cta/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta/40"
              >
                <GraduationCap className="h-4 w-4" />
                New to Typing? Learn First
              </Link>
            </header>

            {currentPassage.question && (
              <div className="mb-8 rounded-2xl border border-border bg-muted/40 px-6 py-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                  Writing Task 2 · {currentPassage.difficulty}
                </p>
                <p className="mt-2 whitespace-pre-line text-lg leading-relaxed text-foreground">{currentPassage.question}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  Below is a band 7 sample answer of over 250 words. Type it and notice the shape: an introduction with a
                  clear position, two body paragraphs, a conclusion. Press Enter at each new paragraph.
                </p>
              </div>
            )}

            <dl className="mb-6 grid grid-cols-2 gap-y-6 sm:grid-cols-4">
              {stats.map((s, i) => (
                <div key={s.label} className={cn("px-0 sm:px-6", i > 0 && "sm:border-l sm:border-border", i === 0 && "sm:pl-0")}>
                  <dt className="text-sm text-muted-foreground">{s.label}</dt>
                  <dd
                    className={cn(
                      "mt-1.5 text-3xl font-semibold tracking-tight tabular-nums",
                      s.alert ? "text-destructive" : "text-foreground"
                    )}
                  >
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>

            {isFinished ? (
              <section className={cn(card, "border-border p-8 md:p-12")} aria-live="polite">
                <p className="text-sm text-muted-foreground">
                  {userInput === targetContent ? `Finished in ${formatTime(elapsed)}` : `Time ran out at ${progress}%`}
                </p>
                <h2 className="mt-2 text-5xl font-semibold tracking-tight text-foreground tabular-nums">
                  {wpm} <span className="text-2xl font-normal text-muted-foreground">wpm</span>
                </h2>
                <p className="mt-1 text-lg text-foreground">{accuracy}% accuracy</p>
                <p className="mt-6 max-w-md text-muted-foreground">
                  {accuracy < 95
                    ? "Slow down a little. Accuracy counts more than speed while your fingers learn the keys."
                    : "Clean run. Try a longer passage or the next level up."}
                </p>
                <Button onClick={() => resetPractice()} size="lg" className="mt-8 rounded-xl bg-cta text-white hover:bg-cta-hover">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Practice again
                </Button>
              </section>
            ) : (
              <section aria-label={currentPassage.title}>
                <div
                  className={cn(
                    card,
                    "relative cursor-text p-6 transition-[border-color,box-shadow] md:p-10",
                    isFocused ? "border-cta/40 ring-4 ring-cta/10" : "border-border"
                  )}
                  onClick={() => inputRef.current?.focus()}
                >
                  <p
                    className="select-none whitespace-pre-wrap break-words text-xl leading-[1.65] tracking-[-0.01em] md:text-2xl"
                    aria-hidden="true"
                  >
                    {targetContent.split("").map((char, i) => {
                      const typed = i < userInput.length;
                      const wrong = typed && userInput[i] !== char;
                      return (
                        <span
                          key={i}
                          className={cn(
                            "relative",
                            !typed && "text-muted-foreground/45",
                            typed && !wrong && "text-foreground",
                            wrong && "rounded-sm bg-destructive/10 text-destructive"
                          )}
                        >
                          {i === userInput.length && isFocused && (
                            <span className="absolute -left-px top-[0.25em] bottom-[0.15em] w-0.5 rounded-full bg-cta animate-pulse" />
                          )}
                          {char === "\n" ? (
                            <>
                              <span className="text-base text-muted-foreground/40">↵</span>
                              {"\n"}
                            </>
                          ) : (
                            char
                          )}
                        </span>
                      );
                    })}
                  </p>

                  <textarea
                    ref={inputRef}
                    value={userInput}
                    onChange={handleInputChange}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") resetPractice();
                    }}
                    aria-label={`Type the passage: ${currentPassage.title}`}
                    className="absolute inset-0 h-full w-full cursor-text resize-none opacity-0"
                    autoFocus
                    spellCheck={false}
                    autoCorrect="off"
                    autoCapitalize="off"
                  />

                  <div className="mt-8 h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-cta transition-[width] duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1 text-sm text-muted-foreground">
                  <span>
                    {isStarted
                      ? `${userInput.length} of ${targetContent.length} characters`
                      : isFocused
                        ? "Start typing. The timer begins on your first key."
                        : "Click the passage to start."}
                  </span>
                  <button
                    type="button"
                    onClick={() => resetPractice()}
                    className="inline-flex min-h-9 items-center gap-1.5 transition-colors hover:text-foreground"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restart
                    <kbd className="ml-1 rounded-md border border-border bg-muted/60 px-1.5 py-0.5 font-sans text-[11px]">Esc</kbd>
                  </button>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      <TypingOnboarding isOpen={isOnboardingOpen} onClose={completeOnboarding} />
    </div>
  );
}
