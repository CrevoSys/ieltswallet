"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  AlertCircle, 
  ArrowRight, 
  Clock, 
  BookOpen, 
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent dark:from-amber-950/30 dark:via-card dark:to-card p-5 sm:p-6 shadow-xs transition-all">
      {/* Top accent pill & dismiss */}
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2">
          <Badge className="bg-amber-500 text-white font-bold text-xs px-2.5 py-0.5 rounded-md flex items-center gap-1.5 shadow-xs">
            <AlertCircle className="w-3.5 h-3.5" />
            UNFINISHED SESSION IN PROGRESS
          </Badge>
          <span className="text-xs text-muted-foreground font-medium hidden sm:inline">
            Started {new Date(task.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="text-muted-foreground hover:text-foreground text-xs p-1 rounded-md hover:bg-muted/60 transition-colors"
          title="Dismiss banner"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Info */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-foreground tracking-tight">
                {task.title}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                {task.subtitle}
              </p>
            </div>
          </div>

          {/* Progress bar and details */}
          <div className="pt-2 max-w-lg">
            <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
              <span className="text-foreground font-semibold">
                Progress: {task.progressPercentage}%
              </span>
              <span className="text-muted-foreground flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                ~{task.timeLeftMinutes} mins remaining • {task.questionsRemaining}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted/80 overflow-hidden border border-border/40">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full transition-all duration-500"
                style={{ width: `${task.progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action */}
        <div className="flex items-center gap-3 self-start md:self-center shrink-0">
          <Link href={task.resumeUrl}>
            <Button className="bg-amber-600 hover:bg-amber-700 text-white font-bold h-11 px-5 rounded-xl shadow-xs flex items-center gap-2">
              Resume Test
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setDismissed(true)}
            className="h-11 px-3 text-xs font-semibold rounded-xl border-border hover:bg-muted"
          >
            Review Later
          </Button>
        </div>
      </div>
    </div>
  );
}
