"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dashCard } from "./card";

interface UnfinishedTaskProps {
  task: {
    id: string;
    title: string;
    subtitle: string;
    progressPercentage: number;
    questionsRemaining: string;
    timeLeftMinutes: number;
    resumeUrl: string;
    startedAt: string;
  } | null;
}

export function UnfinishedTaskCard({ task }: UnfinishedTaskProps) {
  const [dismissed, setDismissed] = useState(false);

  if (!task || dismissed) {
    return null;
  }

  const startedAt = new Date(task.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={`${dashCard} p-5 flex flex-col md:flex-row md:items-center gap-5`}>
      <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
        <BookOpen className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0 space-y-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-slate-900 dark:text-white truncate">{task.title}</h3>
          <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400">
            In progress
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
          {task.subtitle} · Started {startedAt}
          <span className="inline-flex items-center gap-1">
            · <Clock className="w-3.5 h-3.5" /> ~{task.timeLeftMinutes} min left · {task.questionsRemaining}
          </span>
        </p>
        <div className="flex items-center gap-3 max-w-md">
          <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${task.progressPercentage}%` }} />
          </div>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">{task.progressPercentage}%</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          variant="ghost"
          onClick={() => setDismissed(true)}
          className="h-10 px-4 text-sm font-medium rounded-xl text-slate-500"
        >
          Later
        </Button>
        <Link
          href={task.resumeUrl}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-semibold transition-all active:scale-[0.98]"
        >
          Resume test
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
