"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb } from "lucide-react";
import type { Part } from "@/types/listening";
import { activeCue, findQuote, splitTranscript } from "@/lib/ielts/transcript";
import { cn } from "@/lib/utils";

type Props = { part: Part; time: number; onSeek: (seconds: number) => void };

export default function Transcript({ part, time, onSeek }: Props) {
  const ref = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLSpanElement>(null);
  const [ideas, setIdeas] = useState(false);

  const sentences = useMemo(
    () => splitTranscript(part.transcript ?? ""),
    [part.transcript],
  );
  // Cues that don't line up with the sentences would highlight the wrong text, so ignore them.
  const cues = part.cues?.length === sentences.length ? part.cues : undefined;
  const active = cues ? activeCue(cues, time) : -1;

  const answersAt = useMemo(() => {
    const m = new Map<number, number[]>();
    for (const [id, q] of Object.entries(part.answerQuotes ?? {})) {
      const i = findQuote(sentences, q);
      if (i >= 0)
        m.set(
          i,
          [...(m.get(i) ?? []), Number(id)].sort((a, b) => a - b),
        );
    }
    return m;
  }, [part.answerQuotes, sentences]);

  // Keep the playing sentence in view (only when the panel scrolls on its own, i.e. desktop).
  useEffect(() => {
    const box = ref.current;
    const el = activeRef.current;
    if (!box || !el || box.scrollHeight <= box.clientHeight) return;
    box.scrollTo({
      top: el.offsetTop - box.clientHeight / 3,
      behavior: "smooth",
    });
  }, [active]);

  // Group sentences back into their lines for display.
  const lines: { speaker?: string; items: number[] }[] = [];
  sentences.forEach((s, i) => {
    const prev = i > 0 ? sentences[i - 1] : undefined;
    if (prev && prev.line === s.line) lines[lines.length - 1].items.push(i);
    else lines.push({ speaker: s.speaker, items: [i] });
  });

  return (
    <section
      ref={ref}
      id="part-transcript"
      data-no-highlight
      aria-label="Audio transcript"
      className="relative rounded-lg border border-border bg-muted/40 lg:sticky lg:top-20 lg:max-h-[calc(100vh-10rem)] lg:self-start lg:overflow-y-auto"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-muted/95 px-4 py-2 backdrop-blur sm:px-5">
        <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {cues ? "Transcript · click a sentence to play" : "Transcript"}
        </span>
        {answersAt.size > 0 && (
          <button
            type="button"
            onClick={() => setIdeas((v) => !v)}
            aria-pressed={ideas}
            title="Show where each answer is"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold transition-colors",
              ideas
                ? "border-amber-500 bg-amber-400 text-amber-950"
                : "border-border bg-background hover:bg-muted",
            )}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {ideas ? "Hide answers" : "Show answers"}
          </button>
        )}
      </div>
      <div className="space-y-2.5 p-4 text-sm leading-relaxed text-foreground/90 sm:p-5">
        {lines.map(({ speaker, items }) => {
          const body = items.map((i) => {
            const ids = ideas ? answersAt.get(i) : undefined;
            return (
              <Fragment key={i}>
                {ids?.map((id) => (
                  <span
                    key={id}
                    className="mr-1 inline-block rounded bg-green-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white"
                  >
                    Answer {id}
                  </span>
                ))}
                <span
                  ref={i === active ? activeRef : undefined}
                  role={cues ? "button" : undefined}
                  tabIndex={cues ? 0 : undefined}
                  onClick={cues ? () => onSeek(cues[i]) : undefined}
                  onKeyDown={
                    cues
                      ? (e) =>
                          (e.key === "Enter" || e.key === " ") &&
                          (e.preventDefault(), onSeek(cues[i]))
                      : undefined
                  }
                  className={cn(
                    "rounded px-0.5 transition-colors",
                    cues && "cursor-pointer hover:bg-primary/10",
                    ids && "bg-green-500/20 ring-1 ring-green-600/40",
                    i === active && "bg-primary/20 text-foreground",
                  )}
                >
                  {sentences[i].text}
                </span>{" "}
              </Fragment>
            );
          });
          return speaker ? (
            <p key={items[0]}>
              <span className="mr-2 inline-block rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-primary">
                {speaker}
              </span>
              {body}
            </p>
          ) : (
            <h3 key={items[0]} className="text-base font-bold text-foreground">
              {body}
            </h3>
          );
        })}
      </div>
    </section>
  );
}
