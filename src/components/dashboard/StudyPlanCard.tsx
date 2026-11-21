"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { CalendarCheck, Headphones, BookOpen, PenTool, Mic2, ArrowRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buildStudyPlan, type Module, type ModuleStat } from "@/lib/study-plan";

const MODULE_STYLE: Record<Module, { icon: React.ElementType; box: string; color: string }> = {
  listening: { icon: Headphones, box: "bg-[#F1F6FC] dark:bg-sky-950/40", color: "text-[#3572C6] dark:text-sky-400" },
  reading: { icon: BookOpen, box: "bg-[#FFF4D2] dark:bg-amber-950/40", color: "text-[#D97706] dark:text-amber-400" },
  writing: { icon: PenTool, box: "bg-[#F1F6FC] dark:bg-purple-950/40", color: "text-[#234C88] dark:text-purple-400" },
  speaking: { icon: Mic2, box: "bg-[#E8F5E9] dark:bg-emerald-950/40", color: "text-[#2E7D32] dark:text-emerald-400" },
};

interface StudyPlanCardProps {
  moduleStats: Record<string, ModuleStat>;
  targetBand: number;
}

export function StudyPlanCard({ moduleStats, targetBand }: StudyPlanCardProps) {
  const plan = useMemo(() => buildStudyPlan(moduleStats, targetBand), [moduleStats, targetBand]);
  const totalMinutes = plan.reduce((sum, d) => sum + d.minutes, 0);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs" aria-labelledby="study-plan-title">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 id="study-plan-title" className="font-extrabold text-base sm:text-lg tracking-tight">
              Your 7-Day Study Plan
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground font-medium">
              Built from your scores — weakest skills get the most time
            </p>
          </div>
        </div>
        <Badge variant="outline" className="shrink-0 font-bold text-xs rounded-full">
          ~{Math.round(totalMinutes / 60)} hrs / week
        </Badge>
      </div>

      <ol className="space-y-2">
        {plan.map((d, i) => {
          const style = MODULE_STYLE[d.module];
          const Icon = style.icon;
          return (
            <li key={i}>
              <Link
                href={d.href}
                className="group flex items-center gap-3 rounded-xl border border-border/60 p-3 hover:border-primary/40 hover:bg-muted/40 transition-colors"
              >
                <span className="w-12 shrink-0 text-xs font-bold text-muted-foreground">{d.day}</span>
                <span className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${style.box} ${style.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-foreground truncate">{d.title}</span>
                  <span className="block text-xs text-muted-foreground">{d.detail}</span>
                </span>
                <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  {d.minutes}m
                </span>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
