"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Headphones } from "lucide-react";
import { BOOKS, TESTS } from "@/types/listening";
import { cn } from "@/lib/utils";

// Cambridge 21 → 10 in two rows; clicking a book opens its Test 1–4 menu.
export default function BookPicker() {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {[...BOOKS].reverse().map((b) => (
        <div key={b} className="relative">
          <button
            type="button"
            onClick={() => setOpen(open === b ? null : b)}
            aria-expanded={open === b}
            aria-controls={`tests-${b}`}
            className={cn(
              "w-full rounded-2xl border bg-card p-5 text-left transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              open === b ? "border-primary" : "border-border"
            )}
          >
            <Headphones className="mb-3 h-5 w-5 text-primary" />
            <span className="block text-xs font-bold uppercase tracking-widest text-muted-foreground">Cambridge</span>
            <span className="flex items-center justify-between text-3xl font-black">
              {b}
              <ChevronDown className={cn("h-5 w-5 text-muted-foreground transition-transform", open === b && "rotate-180")} />
            </span>
          </button>
          {open === b && (
            <ul id={`tests-${b}`} className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
              {TESTS.map((t) => (
                <li key={t}>
                  <Link href={`/listening/${b}/${t}`} className="block px-4 py-2.5 text-sm font-bold hover:bg-muted hover:text-primary">
                    Test {t}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
