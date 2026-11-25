"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Headphones, Play } from "lucide-react";
import { BOOKS, TESTS } from "@/types/listening";
import { cn } from "@/lib/utils";

// Cambridge 21 → 10, two per row; clicking a book reveals its Test 1–4 buttons.
export default function BookPicker() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
      {[...BOOKS].reverse().map((b) => {
        const isOpen = open === b;
        return (
          <div
            key={b}
            className={cn(
              "overflow-hidden rounded-3xl border bg-card transition-all duration-200",
              isOpen ? "border-primary shadow-lg shadow-primary/15 ring-4 ring-primary/10" : "border-border hover:border-primary/40 hover:shadow-md"
            )}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : b)}
              aria-expanded={isOpen}
              aria-controls={`tests-${b}`}
              className="flex w-full items-center gap-4 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-md shadow-primary/30">
                <Headphones className="h-7 w-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-widest text-primary">Cambridge IELTS</span>
                <span className="block text-3xl font-black leading-tight text-foreground">Book {b}</span>
                <span className="block text-sm font-medium text-muted-foreground">4 listening tests · 40 questions each</span>
              </span>
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200",
                  isOpen ? "rotate-180 bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                )}
              >
                <ChevronDown className="h-5 w-5" />
              </span>
            </button>

            {isOpen && (
              <div id={`tests-${b}`} className="grid grid-cols-2 gap-3 border-t border-primary/15 bg-primary/5 p-4 sm:grid-cols-4">
                {TESTS.map((t) => (
                  <Link
                    key={t}
                    href={`/listening/${b}/${t}`}
                    className="group flex items-center justify-center gap-2 rounded-xl border border-primary/25 bg-card px-3 py-3 text-sm font-bold text-foreground transition-colors hover:border-transparent hover:bg-gradient-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <Play className="h-3.5 w-3.5 fill-current text-primary group-hover:text-white" />
                    Test {t}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
