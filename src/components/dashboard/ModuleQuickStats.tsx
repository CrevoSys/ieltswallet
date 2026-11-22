"use client";

import React from "react";
import { Target, Award, BookOpen, TrendingUp } from "lucide-react";
import { dashCard } from "./card";

interface ModuleStatProps {
  moduleStats?: Record<string, { total: number; avgBand: number; targetBand: number }>;
  overallBand?: number;
  targetBand?: number;
  totalTests?: number;
  growthPercentage?: number;
  lostPercentage?: number;
  totalHours?: number;
}

const tone = {
  blue: "text-primary bg-primary/10",
  amber: "text-amber-600 bg-amber-500/10 dark:text-amber-400",
  green: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400",
  slate: "text-slate-600 bg-slate-500/10 dark:text-slate-300",
};

export function ModuleQuickStats({
  overallBand = 0,
  targetBand = 7.5,
  totalTests = 0,
  growthPercentage = 0,
  lostPercentage = 0,
  totalHours = 0,
}: ModuleStatProps) {
  const kpiCards = [
    {
      title: "Target band",
      value: targetBand.toFixed(1),
      chip: "Goal",
      chipTone: tone.blue,
      foot: "Your exam goal",
      icon: Target,
    },
    {
      title: "Predicted band",
      value: overallBand > 0 ? overallBand.toFixed(1) : "—",
      chip: overallBand > 0 ? `${Math.max(targetBand - overallBand, 0).toFixed(1)} to go` : "No data",
      chipTone: tone.amber,
      foot: overallBand > 0 ? "From your recent tests" : "Take a test to see it",
      icon: Award,
    },
    {
      title: "Tests completed",
      value: String(totalTests),
      chip: `${totalHours} hrs`,
      chipTone: tone.slate,
      foot: "Time spent practising",
      icon: BookOpen,
    },
    {
      title: "Growth rate",
      value: `${growthPercentage > 0 ? "+" : ""}${growthPercentage}%`,
      chip: `${lostPercentage}% wrong`,
      chipTone: growthPercentage >= 0 ? tone.green : "text-rose-600 bg-rose-500/10",
      foot: "Change in accuracy",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpiCards.map(({ title, value, chip, chipTone, foot, icon: Icon }) => (
        <div key={title} className={`${dashCard} p-5 flex flex-col gap-3`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300 truncate">{title}</span>
            <Icon className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-[28px] leading-none font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {value}
            </span>
            <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded-md whitespace-nowrap ${chipTone}`}>
              {chip}
            </span>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 truncate">{foot}</span>
        </div>
      ))}
    </div>
  );
}
