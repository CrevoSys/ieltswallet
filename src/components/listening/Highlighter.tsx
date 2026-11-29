"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Highlighter as HighlighterIcon } from "lucide-react";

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
    mark.title = "Click to remove highlight";
    mark.dataset.hl = "";
    t.replaceWith(mark);
    mark.appendChild(t);
  }
}

// shortcut: highlights live in the DOM only, so they clear on reload or part change; persist offsets if users want them kept.
export default function Highlighter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  // selectionchange covers mouse, keyboard and touch selection alike.
  useEffect(() => {
    const onChange = () => {
      const sel = window.getSelection();
      const range = sel && sel.rangeCount ? sel.getRangeAt(0) : null;
      if (
        !range ||
        range.collapsed ||
        !sel!.toString().trim() ||
        !ref.current?.contains(range.commonAncestorContainer)
      )
        return setPos(null);
      const r = range.getBoundingClientRect();
      setPos({ x: r.left + r.width / 2, y: r.top });
    };
    document.addEventListener("selectionchange", onChange);
    return () => document.removeEventListener("selectionchange", onChange);
  }, []);

  const apply = () => {
    const sel = window.getSelection();
    if (sel?.rangeCount) highlightRange(sel.getRangeAt(0));
    sel?.removeAllRanges();
    setPos(null);
  };

  return (
    <div
      ref={ref}
      className={className}
      onClick={(e) => {
        const mark = (e.target as HTMLElement).closest("mark[data-hl]");
        if (mark && !window.getSelection()?.toString())
          mark.replaceWith(...mark.childNodes);
      }}
    >
      {children}
      {pos && (
        <button
          type="button"
          // Keep the text selected when the button is pressed.
          onMouseDown={(e) => e.preventDefault()}
          onClick={apply}
          style={{ left: pos.x, top: pos.y }}
          className="fixed z-50 -translate-x-1/2 -translate-y-[calc(100%+8px)] inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 text-xs font-bold text-background shadow-lg"
        >
          <HighlighterIcon className="h-3.5 w-3.5" /> Highlight
        </button>
      )}
    </div>
  );
}
