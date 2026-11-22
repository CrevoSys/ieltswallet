"use client";

import React, { useState } from "react";
import { TrendingUp, TrendingDown, Lightbulb } from "lucide-react";
import { dashCard } from "./card";

interface ModuleStatItem {
  total: number;
  avgBand: number;
  targetBand: number;
}

interface TargetScoreAnalyticsProps {
  overallBand: number;
  targetBand: number;
  moduleStats: Record<string, ModuleStatItem>;
  growthPercentage: number;
  lostPercentage: number;
  growthHighlights: Array<{
    skill: string;
    area: string;
    metric: string;
    detail: string;
    positive: boolean;
  }>;
  lostPointsAnalysis: Array<{
    skill: string;
    weakness: string;
    percentageLost: string;
    impact: string;
    tip: string;
  }>;
  weeklyActivity: Array<{ day: string; tests: number; band: number }>;
}

export function TargetScoreAnalytics({
  overallBand,
  targetBand,
  growthPercentage,
  lostPercentage,
  growthHighlights,
  lostPointsAnalysis,
  weeklyActivity,
}: TargetScoreAnalyticsProps) {
  const [activeTab, setActiveTab] = useState<"activity" | "growth" | "lost">("activity");

  // Last 7 days from the API (oldest first). Bar height = tests that day.
  const weekDays = weeklyActivity.map((d, i) => ({ ...d, active: i === weeklyActivity.length - 1 }));
  const maxTests = Math.max(1, ...weekDays.map((d) => d.tests));
  const weekTotal = weekDays.reduce((n, d) => n + d.tests, 0);
  const gap = overallBand > 0 ? Math.max(targetBand - overallBand, 0).toFixed(1) : null;

  const tabs = [
    { id: "activity" as const, label: "This week" },
    { id: "growth" as const, label: `Growth ${growthPercentage > 0 ? "+" : ""}${growthPercentage}%` },
    { id: "lost" as const, label: `Lost points ${lostPercentage}%` },
  ];

  return (
    <div className={`${dashCard} p-5 sm:p-6 space-y-6`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Score progress</h2>
        <div role="tablist" className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] text-xs self-start">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`h-8 px-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? "bg-card text-slate-900 dark:text-white shadow-[0_1px_2px_rgba(16,24,40,0.08)]"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "activity" && (
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6 md:gap-8 items-end">
          <div className="space-y-5">
            <div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Predicted band</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-[40px] leading-none font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
                  {overallBand > 0 ? overallBand.toFixed(1) : "—"}
                </span>
                {gap && (
                  <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    {gap} to go
                  </span>
                )}
              </div>
            </div>
            <dl className="grid grid-cols-2 md:grid-cols-1 gap-3 text-sm">
              <div className="flex md:items-center justify-between gap-2 flex-col md:flex-row">
                <dt className="text-slate-500 dark:text-slate-400">Goal</dt>
                <dd className="font-medium text-slate-900 dark:text-white tabular-nums">Band {targetBand}</dd>
              </div>
              <div className="flex md:items-center justify-between gap-2 flex-col md:flex-row">
                <dt className="text-slate-500 dark:text-slate-400">Tests this week</dt>
                <dd className="font-medium text-slate-900 dark:text-white tabular-nums">{weekTotal}</dd>
              </div>
            </dl>
          </div>

          <div>
            {weekDays.length === 0 ? (
              <p className="h-40 flex items-center justify-center text-sm text-slate-400">No activity yet this week.</p>
            ) : (
              <div className="grid gap-2 sm:gap-3 h-44" style={{ gridTemplateColumns: `repeat(${weekDays.length}, minmax(0, 1fr))` }}>
                {weekDays.map((d, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2 min-w-0">
                    <div className="relative flex-1 w-full flex items-end">
                      <div
                        className={`group w-full rounded-lg transition-colors ${
                          d.active ? "bg-primary" : "bg-slate-100 dark:bg-white/[0.06] hover:bg-primary/25"
                        }`}
                        style={{ height: `${Math.max(6, (d.tests / maxTests) * 100)}%` }}
                        title={`${d.tests} tests${d.band > 0 ? ` · Band ${d.band}` : ""}`}
                      >
                        <span
                          className={`absolute -top-5 left-1/2 -translate-x-1/2 text-[11px] font-semibold tabular-nums ${
                            d.active ? "text-slate-900 dark:text-white" : "text-slate-500 opacity-0 group-hover:opacity-100"
                          } transition-opacity`}
                        >
                          {d.tests}
                        </span>
                      </div>
                    </div>
                    <span className={`text-xs truncate ${d.active ? "text-primary font-medium" : "text-slate-400"}`}>{d.day}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "growth" && (
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 pb-2">
            Band change, last 5 tests against the 5 before:{" "}
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {growthPercentage > 0 ? "+" : ""}{growthPercentage}%
            </span>
          </p>
          {growthHighlights.length === 0 && (
            <p className="text-sm text-slate-400 py-6 text-center">Finish at least 6 graded tests to see your growth trend.</p>
          )}
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {growthHighlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 py-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">{item.skill}: {item.area}</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.detail}</p>
                </div>
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">{item.metric}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === "lost" && (
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 pb-2">
            <span className="font-medium text-rose-600 dark:text-rose-400">{lostPercentage}%</span> of answers were wrong across graded tests.
          </p>
          {lostPointsAnalysis.length === 0 && (
            <p className="text-sm text-slate-400 py-6 text-center">Weak-area analysis is coming soon.</p>
          )}
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {lostPointsAnalysis.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 py-3.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">{item.skill}: {item.weakness}</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-px" />
                    {item.tip}
                  </p>
                </div>
                <span className="text-sm font-medium text-rose-600 dark:text-rose-400 tabular-nums shrink-0">{item.percentageLost}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
