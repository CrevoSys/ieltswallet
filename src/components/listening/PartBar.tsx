"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { groupIds, type Answers, type Group } from "@/types/listening";
import { cn } from "@/lib/utils";

export const answered = (v: Answers[string] | undefined) =>
  Array.isArray(v) ? v.length > 0 : typeof v === "string" && v.trim() !== "";

/** A checkbox group keeps all its letters under its first id: question n of the group counts once n letters are picked. */
export function isDoneIn(groups: Group[], answers: Answers, id: number) {
  const ids = groups.filter((g) => g.type === "checkbox").map(groupIds).find((g) => g.includes(id));
  if (!ids) return answered(answers[id]);
  const picked = answers[ids[0]];
  return Array.isArray(picked) && picked.length > ids.indexOf(id);
}

function jumpTo(id: number) {
  const box = document.querySelector(`[data-q="${id}"]`);
  box?.scrollIntoView({ behavior: "smooth", block: "center" });
  (
    box?.querySelector<HTMLElement>("input,select") ??
    box?.closest("fieldset,li,div")?.querySelector<HTMLElement>("input,select")
  )?.focus({ preventScroll: true });
}

/**
 * The real computer test's bottom bar: the open part lists its question numbers (a line above each turns dark once
 * answered), the other parts show "Part 2  0 of 13", and ✓ submits. Remount it (key) when the part changes.
 */
export default function PartBar({
  parts,
  idx,
  isDone,
  onGo,
  onSubmit,
}: {
  parts: { part: number; ids: number[] }[];
  idx: number;
  isDone: (id: number) => boolean;
  onGo: (i: number) => void;
  onSubmit: () => void;
}) {
  const [current, setCurrent] = useState(parts[idx].ids[0]);
  // Typing into a gap moves the highlight to that question, like the real test.
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const n = Number((e.target as Element | null)?.getAttribute?.("aria-label")?.match(/^Question (\d+)$/)?.[1]);
      if (n) setCurrent(n);
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);

  return (
    <div className="flex min-w-0 items-stretch">
      <nav aria-label="Question numbers" className="flex min-w-0 flex-1 items-center overflow-x-auto">
        {parts.map((p, i) =>
          i === idx ? (
            <div key={p.part} aria-current="step" className="mx-1 flex shrink-0 items-center gap-3 rounded-lg border-2 border-primary bg-primary/5 px-3 py-1">
              <span className="font-bold whitespace-nowrap">Part {p.part}</span>
              <div className="flex gap-0.5">
                {p.ids.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setCurrent(id);
                      jumpTo(id);
                    }}
                    aria-label={`Go to question ${id}${isDone(id) ? ", answered" : ""}`}
                    aria-current={current === id ? "true" : undefined}
                    className="flex flex-col items-center"
                  >
                    <span className={cn("mb-1 h-0.5 w-7", isDone(id) ? "bg-foreground" : "bg-border")} />
                    <span
                      className={cn(
                        "flex h-7 min-w-7 items-center justify-center rounded px-1 text-sm tabular-nums hover:bg-muted",
                        current === id && "border-2 border-primary font-bold",
                      )}
                    >
                      {id}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              key={p.part}
              type="button"
              onClick={() => onGo(i)}
              className="flex flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap px-3 py-3 text-sm hover:bg-muted"
            >
              <span className="font-semibold">Part {p.part}</span>
              <span className="text-muted-foreground">
                {p.ids.filter(isDone).length} of {p.ids.length}
              </span>
            </button>
          ),
        )}
      </nav>
      <button
        type="button"
        onClick={onSubmit}
        aria-label="Submit test"
        title="Submit test"
        className="flex w-16 shrink-0 items-center justify-center bg-muted hover:bg-muted-foreground/20"
      >
        <Check className="h-6 w-6" strokeWidth={3} />
      </button>
    </div>
  );
}
