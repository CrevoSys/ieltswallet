"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, GraduationCap, Headphones } from "lucide-react";
import type { ListeningTestData, Mode } from "@/lib/listening/schema";
import TestProvider, { REVIEW_SECONDS } from "./TestProvider";
import TestPlayer from "./TestPlayer";

const MODES: { mode: Mode; title: string; icon: typeof Headphones; points: string[] }[] = [
  {
    mode: "practice",
    title: "Practice",
    icon: Headphones,
    points: ["Pause, rewind and change speed", "Jump to any part", "Audioscript available"],
  },
  {
    mode: "exam",
    title: "Exam",
    icon: GraduationCap,
    points: [
      "Audio plays once, no pausing",
      `${REVIEW_SECONDS / 60} minutes to check answers at the end`,
      "Submits automatically",
    ],
  },
];

export default function ListeningTestClient({ test }: { test: ListeningTestData }) {
  const [mode, setMode] = useState<Mode | null>(null);

  if (mode) {
    return (
      <TestProvider test={test} mode={mode}>
        <TestPlayer />
      </TestProvider>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/listening" className="mb-8 inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary">
          <ChevronLeft className="w-4 h-4" /> Listening tests
        </Link>
        <p className="text-xs font-black uppercase tracking-widest text-primary">Cambridge IELTS {test.book}</p>
        <h1 className="mt-1 mb-2 text-3xl font-black tracking-tight text-foreground">Listening Test {test.testNumber}</h1>
        <p className="mb-8 text-muted-foreground">4 parts · 40 questions · about 30 minutes. Use headphones if you can.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {MODES.map(({ mode: m, title, icon: Icon, points }) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className="group rounded-3xl border border-border bg-card p-6 text-left transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <span className="mb-4 flex w-11 h-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="w-5 h-5" />
              </span>
              <span className="block text-xl font-black text-foreground">{title} mode</span>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {points.map((p) => (
                  <li key={p}>• {p}</li>
                ))}
              </ul>
              <span className="mt-5 inline-block text-sm font-black text-primary group-hover:underline">
                Start {title.toLowerCase()} →
              </span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
