"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

type Entry = {
  word: string;
  phonetic?: string;
  meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[];
};
// Inline, not in globals.css: Turbopack's CSS parser rejects ::highlight() even though browsers support it.
const HOVER_CSS = "::highlight(dict-hover){text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}";

type Pop = { x: number; y: number; word: string; entry?: Entry | null };

const WORD_CHAR = /[A-Za-z'’-]/;

/** The word under a point, from the caret position the browser reports there, with its range for the hover underline. */
function wordAt(x: number, y: number): { word: string; range: Range } | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const pos = doc.caretPositionFromPoint?.(x, y);
  const range = pos ? null : doc.caretRangeFromPoint?.(x, y);
  const node = pos?.offsetNode ?? range?.startContainer;
  const offset = pos?.offset ?? range?.startOffset ?? 0;
  if (!node || node.nodeType !== Node.TEXT_NODE) return null;
  const t = (node as Text).data;
  let s = offset;
  let e = offset;
  while (s > 0 && WORD_CHAR.test(t[s - 1])) s--;
  while (e < t.length && WORD_CHAR.test(t[e])) e++;
  while (s < e && !/[A-Za-z]/.test(t[s])) s++;
  while (e > s && !/[A-Za-z]/.test(t[e - 1])) e--;
  if (e - s < 2) return null;
  const r = document.createRange();
  r.setStart(node, s);
  r.setEnd(node, e);
  return { word: t.slice(s, e), range: r };
}

/**
 * Dictionary mode: while `on`, clicking a word inside `scope` shows its definitions (Free Dictionary API).
 * Clicks on form controls and text selections (highlighting) are left alone.
 */
export default function Dictionary({ on, scope }: { on: boolean; scope: React.RefObject<HTMLElement | null> }) {
  const [pop, setPop] = useState<Pop | null>(null);
  const cache = useRef(new Map<string, Entry | null>());

  useEffect(() => {
    const el = scope.current;
    if (!on || !el) return setPop(null);
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (target.closest("input, select, button, label, [data-dict-pop]")) return;
      if (window.getSelection()?.toString().trim()) return;
      const word = wordAt(e.clientX, e.clientY)?.word;
      if (!word) return setPop(null);
      const key = word.toLowerCase();
      const hit = cache.current.get(key);
      setPop({ x: e.clientX, y: e.clientY, word, entry: hit });
      if (hit !== undefined) return;
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`)
        .then((r) => (r.ok ? (r.json() as Promise<Entry[]>) : null))
        .then((d) => d?.[0] ?? null)
        .catch(() => null)
        .then((entry) => {
          cache.current.set(key, entry);
          setPop((p) => (p?.word === word ? { ...p, entry } : p));
        });
    };
    // Underline the word under the mouse (CSS Custom Highlight API; browsers without it just skip the underline).
    const hl = typeof CSS !== "undefined" && "highlights" in CSS ? CSS.highlights : null;
    const onMove = (e: MouseEvent) => {
      const target = e.target as Element;
      const hit = target.closest("input, select, button, label, [data-dict-pop]") ? null : wordAt(e.clientX, e.clientY);
      if (hit) hl?.set("dict-hover", new Highlight(hit.range));
      else hl?.delete("dict-hover");
    };
    const onLeave = () => hl?.delete("dict-hover");
    el.addEventListener("click", onClick);
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("click", onClick);
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      hl?.delete("dict-hover");
    };
  }, [on, scope]);

  useEffect(() => {
    if (!pop) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setPop(null);
    window.addEventListener("keydown", close);
    window.addEventListener("scroll", () => setPop(null), { once: true, capture: true });
    return () => window.removeEventListener("keydown", close);
  }, [pop]);

  if (!on) return null;
  if (!pop) return <style>{HOVER_CSS}</style>;
  // Open below the word unless that runs off the bottom of the screen.
  const below = pop.y < window.innerHeight - 260;
  return (
    <>
      <style>{HOVER_CSS}</style>
      <div
        data-dict-pop
        role="dialog"
        aria-label={`Definition of ${pop.word}`}
        style={{ left: Math.min(Math.max(pop.x, 170), window.innerWidth - 170), top: pop.y }}
        className={`fixed z-50 w-80 max-w-[90vw] -translate-x-1/2 rounded-lg border border-border bg-card p-4 text-sm shadow-xl ${below ? "translate-y-5" : "-translate-y-[calc(100%+12px)]"}`}
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <p>
            <span className="text-base font-black">{pop.entry?.word ?? pop.word}</span>
            {pop.entry?.phonetic && <span className="ml-2 text-muted-foreground">{pop.entry.phonetic}</span>}
          </p>
          <button type="button" onClick={() => setPop(null)} aria-label="Close" className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        {pop.entry === undefined ? (
          <p className="text-muted-foreground">Looking up…</p>
        ) : pop.entry === null ? (
          <p className="text-muted-foreground">No definition found.</p>
        ) : (
          <ul className="max-h-56 space-y-2 overflow-y-auto">
            {pop.entry.meanings.slice(0, 3).map((m) => (
              <li key={m.partOfSpeech}>
                <span className="text-xs font-bold italic text-primary">{m.partOfSpeech}</span>
                <p>{m.definitions[0]?.definition}</p>
                {m.definitions[0]?.example && <p className="text-muted-foreground">“{m.definitions[0].example}”</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
