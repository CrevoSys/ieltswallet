"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  BookOpen, 
  Headphones, 
  PenTool, 
  Mic2, 
  ArrowUpRight,
} from "lucide-react";
import { dashCard } from "./card";

interface TestResultItem {
  id: string;
  bookTitle: string;
  bookId: string;
  moduleId: string;
  testId: string;
  score: number;
  totalQuestions: number;
  bandScore: number;
  graded?: boolean;
  completedAt: string;
  accuracyPercentage: number;
}

interface RecentPracticeListProps {
  results: TestResultItem[];
  isLoading?: boolean;
}

export function RecentPracticeList({ results, isLoading = false }: RecentPracticeListProps) {
  const [filterModule, setFilterModule] = useState<string>("all");

  const filteredResults = results.filter((r) => filterModule === "all" || r.moduleId === filterModule);

  const moduleIcon: Record<string, { icon: typeof BookOpen; tone: string }> = {
    listening: { icon: Headphones, tone: "text-primary bg-primary/10" },
    reading: { icon: BookOpen, tone: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400" },
    writing: { icon: PenTool, tone: "text-slate-600 bg-slate-500/10 dark:text-slate-300" },
    speaking: { icon: Mic2, tone: "text-amber-600 bg-amber-500/10 dark:text-amber-400" },
  };

  const totalCompleted = results.length;
  const gradedResults = results.filter((r) => r.graded);
  const avgAccuracy = gradedResults.length > 0
    ? Math.round(gradedResults.reduce((acc, curr) => acc + curr.accuracyPercentage, 0) / gradedResults.length)
    : 0;
  const highestBand = gradedResults.length > 0
    ? Math.max(...gradedResults.map(r => r.bandScore))
    : 0;

  const stats = [
    { label: "Tests", value: String(totalCompleted) },
    { label: "Avg accuracy", value: gradedResults.length ? `${avgAccuracy}%` : "—" },
    { label: "Best band", value: highestBand > 0 ? String(highestBand) : "—" },
  ];

  return (
    <div className={`${dashCard} w-full flex-1 flex flex-col gap-5 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent tests</h2>
          <dl className="flex items-center gap-4 text-xs">
            {stats.map((st) => (
              <div key={st.label} className="flex items-baseline gap-1">
                <dd className="font-semibold text-slate-900 dark:text-white tabular-nums">{st.value}</dd>
                <dt className="text-slate-500 dark:text-slate-400">{st.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div role="tablist" className="flex max-w-full p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] overflow-x-auto scrollbar-none">
          {["all", "reading", "listening", "writing", "speaking"].map((mod) => (
            <button
              key={mod}
              role="tab"
              aria-selected={filterModule === mod}
              onClick={() => setFilterModule(mod)}
              className={`h-8 px-3 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                filterModule === mod
                  ? "bg-card text-slate-900 dark:text-white shadow-[0_1px_2px_rgba(16,24,40,0.08)]"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 py-16 flex items-center justify-center text-sm text-slate-400">Loading your tests…</div>
      ) : filteredResults.length === 0 ? (
        <div className="flex-1 py-14 flex flex-col items-center justify-center gap-3 text-center rounded-xl bg-slate-50 dark:bg-white/[0.03]">
          <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600" />
          <p className="text-sm text-slate-500 dark:text-slate-400">No tests match this filter yet.</p>
          <Link
            href="/listening"
            className="inline-flex items-center h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 active:scale-[0.98] text-white text-sm font-semibold transition-all"
          >
            Start a Cambridge test
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 sm:-mx-6">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead>
              <tr className="text-xs text-slate-400 dark:text-slate-500">
                <th className="font-medium pb-3 pl-5 sm:pl-6">Test</th>
                <th className="font-medium pb-3 px-4">Score</th>
                <th className="font-medium pb-3 px-4 w-[200px]">Accuracy</th>
                <th className="font-medium pb-3 px-4">Band</th>
                <th className="font-medium pb-3 px-4">Date</th>
                <th className="pb-3 pr-5 sm:pr-6"><span className="sr-only">Review</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] border-t border-slate-100 dark:border-white/[0.06]">
              {filteredResults.map((item) => {
                const m = moduleIcon[item.moduleId] ?? { icon: BookOpen, tone: "text-primary bg-primary/10" };
                const Icon = m.icon;
                const book = /^cambridge-(\d+)$/.exec(item.bookId ?? "")?.[1];
                const test = /^test-(\d)$/.exec(item.testId ?? "")?.[1];
                const href =
                  item.moduleId === "listening" || item.moduleId === "reading"
                    ? book && test ? `/${item.moduleId}/${book}/${test}` : `/${item.moduleId}`
                    : item.moduleId === "writing" ? "/writing-lab" : "/speaking-practice";
                return (
                  <tr key={item.id} className="group hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 pl-5 sm:pl-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${m.tone}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 dark:text-white truncate">{item.bookTitle}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{item.moduleId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-slate-900 dark:text-white">
                      {item.graded ? item.score : "—"}
                      <span className="text-slate-400"> / {item.totalQuestions}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {item.graded ? (
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                item.accuracyPercentage >= 80 ? "bg-emerald-500" : item.accuracyPercentage >= 60 ? "bg-primary" : "bg-amber-500"
                              }`}
                              style={{ width: `${item.accuracyPercentage}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums w-9 text-right">{item.accuracyPercentage}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Not graded</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {item.graded ? item.bandScore : "—"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(item.completedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="py-3.5 pr-5 sm:pr-6 text-right">
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1 h-9 px-3 rounded-lg text-sm font-medium text-slate-500 hover:text-primary hover:bg-primary/[0.06] transition-colors"
                      >
                        Review
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
