"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Eraser, Highlighter as HighlighterIcon } from "lucide-react";

const MARK_CLASS =
  "rounded-sm bg-yellow-200 text-inherit cursor-pointer dark:bg-yellow-500/40";

/** Wrap every text node the range touches in a <mark>, splitting nodes at the range edges. */
function highlightRange(range: Range) {
  const { startContainer, startOffset, endContainer, endOffset } = range;
  const root = range.commonAncestorContainer;
  const walker = document.createTreeWalker(
    root.nodeType === Node.TEXT_NODE ? root.parentNode! : root,
    NodeFilter.SHOW_TEXT,
  );
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    if (
      range.intersectsNode(n) &&
      n.data.trim() &&
      !n.parentElement?.closest("mark, select, button, [data-no-highlight]")
    )
      nodes.push(n);
  }
  for (let t of nodes) {
    if (t === endContainer) t.splitText(endOffset);
    if (t === startContainer && startOffset > 0) t = t.splitText(startOffset);
    const mark = document.createElement("mark");
    mark.className = MARK_CLASS;
    mark.dataset.hl = "";
    t.replaceWith(mark);
    mark.appendChild(t);
  }
}

// shortcut: highlights live in the DOM only, so they clear on reload, part change or remount (the Clear menu remounts); persist offsets if users want them kept.
export default function Highlighter({
  children,
  className,
  style,
  onMarksChange,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Called after a highlight is added or removed: are any left? */
  onMarksChange?: (hasMarks: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // mode "clear" when the selection touches an existing highlight.
  const [pop, setPop] = useState<{
    x: number;
    y: number;
    mode: "add" | "clear";
  } | null>(null);

  // selectionchange covers mouse, keyboard and touch selection alike.
  useEffect(() => {
    const onChange = () => {
      const sel = window.getSelection();
      const range = sel && sel.rangeCount ? sel.getRangeAt(0) : null;
      const node = range?.commonAncestorContainer;
      const el =
        node?.nodeType === Node.ELEMENT_NODE
          ? (node as Element)
          : node?.parentElement;
      if (
        !range ||
        range.collapsed ||
        !sel!.toString().trim() ||
        !ref.current?.contains(node!) ||
        el?.closest("[data-no-highlight]")
      )
        return setPop(null);
      const hit = [...ref.current.querySelectorAll("mark[data-hl]")].some((m) =>
        range.intersectsNode(m),
      );
      const r = range.getBoundingClientRect();
      setPop({
        x: r.left + r.width / 2,
        y: r.top,
        mode: hit ? "clear" : "add",
      });
    };
    document.addEventListener("selectionchange", onChange);
    return () => document.removeEventListener("selectionchange", onChange);
  }, []);

  const act = () => {
    const sel = window.getSelection();
    const range = sel?.rangeCount ? sel.getRangeAt(0) : null;
    if (range && pop?.mode === "add") highlightRange(range);
    if (range && pop?.mode === "clear")
      ref.current
        ?.querySelectorAll("mark[data-hl]")
        .forEach(
          (m) => range.intersectsNode(m) && m.replaceWith(...m.childNodes),
        );
    sel?.removeAllRanges();
    setPop(null);
    onMarksChange?.(!!ref.current?.querySelector("mark[data-hl]"));
  };

  return (
    <div ref={ref} className={className} style={style}>
      {children}
      {pop && (
        <button
          type="button"
          // Keep the text selected when the button is pressed.
          onMouseDown={(e) => e.preventDefault()}
          onClick={act}
          style={{ left: pop.x, top: pop.y }}
          className="fixed z-50 -translate-x-1/2 -translate-y-[calc(100%+8px)] inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 text-xs font-bold text-background shadow-lg"
        >
          {pop.mode === "add" ? (
            <HighlighterIcon className="h-3.5 w-3.5" />
          ) : (
            <Eraser className="h-3.5 w-3.5" />
          )}
          {pop.mode === "add" ? "Highlight" : "Clear highlight"}
        </button>
      )}
    </div>
  );
}
