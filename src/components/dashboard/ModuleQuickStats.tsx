"use client";

import React from "react";
import { 
  Target, 
  Award, 
  BookOpen, 
  TrendingUp,
} from "lucide-react";

interface ModuleStatProps {
  moduleStats?: Record<string, { total: number; avgBand: number; targetBand: number }>;
  overallBand?: number;
  targetBand?: number;
  totalTests?: number;
  growthPercentage?: number;
  lostPercentage?: number;
  totalHours?: number;
}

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
      title: "Target Band Score",
      value: `Band ${targetBand}`,
      badge: "Goal",
      icon: Target,
      iconBoxBg: "bg-[#F1F6FC] dark:bg-sky-950/40",
      iconColor: "text-[#3572C6] dark:text-sky-400",
      badgeBg: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 border-sky-200 dark:border-sky-800",
    },
    {
      title: "Predicted Band Score",
      value: overallBand > 0 ? `Band ${overallBand}` : "No data",
      badge: overallBand > 0 ? `${Math.max(targetBand - overallBand, 0).toFixed(1)} to goal` : "Take a test",
      icon: Award,
      iconBoxBg: "bg-[#FFF4D2] dark:bg-amber-950/40",
      iconColor: "text-[#D97706] dark:text-amber-400",
      badgeBg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    },
    {
      title: "Practice Completed",
      value: `${totalTests} Tests`,
      badge: `${totalHours} hrs`,
      icon: BookOpen,
      iconBoxBg: "bg-[#F1F6FC] dark:bg-purple-950/40",
      iconColor: "text-[#234C88] dark:text-purple-400",
      badgeBg: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border-purple-200 dark:border-purple-800",
    },
    {
      title: "Learning Growth Rate",
      value: `${growthPercentage > 0 ? "+" : ""}${growthPercentage}%`,
      badge: `${lostPercentage}% wrong`,
      icon: TrendingUp,
      iconBoxBg: "bg-[#E8F5E9] dark:bg-emerald-950/40",
      iconColor: "text-[#2E7D32] dark:text-emerald-400",
      badgeBg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {kpiCards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)] hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[110px] sm:min-h-[120px] group"
          >
            {/* Top row: Icon on left, Badge on right */}
            <div className="flex items-center justify-between gap-2">
              <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${card.iconBoxBg}`}>
                <Icon className={`w-5 h-5 stroke-[2.2px] ${card.iconColor}`} />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${card.badgeBg}`}>
                {card.badge}
              </span>
            </div>

            {/* Bottom section: Value and Title */}
            <div className="pt-2 sm:pt-3">
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums leading-none">
                {card.value}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 truncate">
                {card.title}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
