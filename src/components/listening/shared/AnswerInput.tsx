"use client";

import { useTest } from "../TestProvider";
import { cn } from "@/lib/utils";

export function QNum({ n, active }: { n: number; active?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex w-7 h-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-black tabular-nums",
        active ? "border-primary bg-primary text-white" : "border-border bg-background text-muted-foreground"
      )}
    >
      {n}
    </span>
  );
}

/** Inline numbered text blank bound to the test state. */
export default function AnswerInput({ n }: { n: number }) {
  const { responses, setAnswer, phase } = useTest();
  const v = responses[String(n)];
  return (
    <span id={`q-${n}`} className="inline-flex items-center gap-1.5 align-middle mx-1 my-1 scroll-mt-40">
      <QNum n={n} />
      <input
        type="text"
        aria-label={`Question ${n}`}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={100}
        disabled={phase === "submitting"}
        value={typeof v === "string" ? v : ""}
        onChange={(e) => setAnswer(n, e.target.value)}
        className="w-40 h-9 rounded-lg border border-border bg-background px-2.5 text-sm font-semibold text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </span>
  );
}
