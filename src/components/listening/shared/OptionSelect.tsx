"use client";

import type { Option } from "@/lib/listening/schema";
import { useTest } from "../TestProvider";
import { QNum } from "./AnswerInput";

/** Numbered dropdown of option letters (matching, map labelling, summary word box). */
export default function OptionSelect({ n, options }: { n: number; options: Option[] }) {
  const { responses, setAnswer, phase } = useTest();
  const v = responses[String(n)];
  return (
    <span id={`q-${n}`} className="inline-flex items-center gap-1.5 align-middle mx-1 my-1 scroll-mt-40">
      <QNum n={n} />
      <select
        aria-label={`Question ${n}`}
        disabled={phase === "submitting"}
        value={typeof v === "string" ? v : ""}
        onChange={(e) => setAnswer(n, e.target.value)}
        className="h-9 min-w-20 rounded-lg border border-border bg-background px-2 text-sm font-bold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      >
        <option value="">–</option>
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.key}
          </option>
        ))}
      </select>
    </span>
  );
}
