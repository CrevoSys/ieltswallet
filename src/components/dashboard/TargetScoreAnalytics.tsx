"use client";

import React, { useState } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  CheckCircle2, 
  Activity,
  Lightbulb,
  AlertTriangle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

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

  // Last 7 days from the API (oldest first). Chart height = tests that day.
  const weekDays = weeklyActivity.map((d, i) => ({ ...d, active: i === weeklyActivity.length - 1 }));
  const maxTests = Math.max(1, ...weekDays.map((d) => d.tests));
  const points = weekDays.map((d, i) => ({
    x: weekDays.length > 1 ? (i / (weekDays.length - 1)) * 700 : 350,
    y: 80 - (d.tests / maxTests) * 70,
  }));
  const linePath = points.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
  const areaPath = points.length ? `${linePath} L700,90 L0,90 Z` : "";
  const peak = weekDays.reduce<(typeof weekDays)[number] | null>(
    (best, d) => (d.tests > (best?.tests ?? 0) ? d : best),
    null
  );
  const lastPoint = points[points.length - 1];

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)] space-y-5">
      {/* Header and Toggle */}
      <div className="space-y-3.5 border-b border-slate-100 dark:border-slate-800/80 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
                Score Trajectory & Weekly Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Continuous performance tracking across all 4 IELTS test components
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-[10px] font-bold text-primary bg-primary/10 border-primary/20 shrink-0">
            Pacing Band {targetBand}
          </Badge>
        </div>

        {/* View switcher tabs - 3-column pill segment */}
        <div className="grid grid-cols-3 bg-slate-100/90 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs max-w-md">
          <button
            onClick={() => setActiveTab("activity")}
            className={`py-1.5 px-3 rounded-lg font-semibold transition-all text-center truncate ${
              activeTab === "activity"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Activity Curve
          </button>
          <button
            onClick={() => setActiveTab("growth")}
            className={`py-1.5 px-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 truncate ${
              activeTab === "growth"
                ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            <span>Growth ({growthPercentage > 0 ? "+" : ""}{growthPercentage}%)</span>
          </button>
          <button
            onClick={() => setActiveTab("lost")}
            className={`py-1.5 px-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 truncate ${
              activeTab === "lost"
                ? "bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-xs font-bold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5 shrink-0" />
            <span>Lost ({lostPercentage}%)</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Activity Curve */}
      {activeTab === "activity" && (
        <div className="space-y-4">
          {/* Top 3 KPI Badges */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block truncate">
                Current Predicted
              </span>
              <div className="text-base sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {overallBand > 0 ? `Band ${overallBand}` : "—"}
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider block truncate">
                Official Goal
              </span>
              <div className="text-base sm:text-xl font-black text-primary mt-0.5">
                Band {targetBand}
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block truncate">
                Gap to Target
              </span>
              <div className="text-base sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {overallBand > 0 ? `${Math.max(targetBand - overallBand, 0).toFixed(1)} Band` : "—"}
              </div>
            </div>
          </div>

          {/* Smooth SVG Activity Wave (Encan.io style) */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50/60 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800/60">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-700 dark:text-slate-300">
                Weekly Practice Volume & Band Score
              </span>
              <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                {peak ? `${peak.day} Peak: ${peak.tests} tests` : "No tests this week"}
              </span>
            </div>

            <div className="relative w-full h-32 pt-2">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 700 90" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="dashboardActivityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1759F1" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#1759F1" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid lines */}
                <line x1="0" y1="20" x2="700" y2="20" stroke="currentColor" strokeDasharray="4 4" className="text-slate-200 dark:text-slate-800" />
                <line x1="0" y1="50" x2="700" y2="50" stroke="currentColor" strokeDasharray="4 4" className="text-slate-200 dark:text-slate-800" />
                <line x1="0" y1="80" x2="700" y2="80" stroke="currentColor" strokeDasharray="4 4" className="text-slate-200 dark:text-slate-800" />

                {/* Gradient Area */}
                {areaPath && <path d={areaPath} fill="url(#dashboardActivityGrad)" />}

                {/* Wave Stroke */}
                <path
                  d={linePath}
                  fill="none"
                  stroke="#1759F1"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Today */}
                {lastPoint && <circle cx={lastPoint.x} cy={lastPoint.y} r="5" fill="#1759F1" stroke="#ffffff" strokeWidth="2.5" />}
              </svg>
            </div>

            {/* Day Labels */}
            <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-500 pt-2">
              {weekDays.map((item, idx) => (
                <div key={idx} className={item.active ? "text-primary font-bold" : ""}>
                  <div>{item.day}</div>
                  <div className="text-[10px] opacity-75 tabular-nums">{item.band > 0 ? `Band ${item.band}` : `${item.tests} tests`}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Growth Highlights */}
      {activeTab === "growth" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-800 dark:text-emerald-300">
              Band change (last 5 tests vs 5 before): {growthPercentage > 0 ? "+" : ""}{growthPercentage}%
            </span>
          </div>

          <div className="space-y-2.5">
            {growthHighlights.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 p-3">
                Complete at least 6 graded tests to see your growth trend.
              </p>
            )}
            {growthHighlights.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.skill}: {item.area}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      {item.metric}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Lost Points Analysis */}
      {activeTab === "lost" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 flex items-center justify-between text-xs">
            <span className="font-bold text-rose-800 dark:text-rose-300">
              {lostPercentage}% of answers wrong across graded tests
            </span>
            <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400">
              Actionable Fixes
            </span>
          </div>

          <div className="space-y-2.5">
            {lostPointsAnalysis.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 p-3">
                Detailed weak-area analysis is coming soon.
              </p>
            )}
            {lostPointsAnalysis.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.skill} — {item.weakness}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 shrink-0">
                    {item.percentageLost}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900/80 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span><strong>Exam Tip:</strong> {item.tip}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
