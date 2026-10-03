"use client";

import React from "react";
import Link from "next/link";
import { 
  Mic2, 
  PenTool, 
  BookOpen, 
  Award, 
  Clock, 
  ArrowRight, 
  Headphones, 
  Sparkles,
  BarChart2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PracticeTrackerProps {
  totalSpeakingSessions: number;
  totalMinutesSpoken: number;
  speakingAvgBand: number;
  totalWritingEvaluations: number;
  totalTestsTaken: number;
  totalMockAttempts: number;
  totalPracticeHours: number;
}

export function SpeakingAndPracticeTracker({
  totalSpeakingSessions,
  totalMinutesSpoken,
  speakingAvgBand,
  totalWritingEvaluations,
  totalTestsTaken,
  totalMockAttempts,
  totalPracticeHours,
}: PracticeTrackerProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary" />
            Practice & Speaking Activity Hub
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Comprehensive log of your interactive speaking sessions and overall practice volume.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Speaking Practice Focused Highlight Card */}
        <div className="lg:col-span-1 rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-card to-card p-6 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold">
                <Mic2 className="w-6 h-6" />
              </div>
              <Badge className="bg-amber-500 text-white font-bold text-xs px-2.5 py-0.5 rounded-md">
                AI Speaking Hub
              </Badge>
            </div>

            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Total Speaking Sessions
              </span>
              <div className="text-3xl font-black text-foreground mt-1 tabular-nums flex items-baseline gap-2">
                {totalSpeakingSessions} <span className="text-sm font-semibold text-muted-foreground">sessions completed</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Avg Band: <strong className="text-foreground">Band {speakingAvgBand}</strong> • {totalMinutesSpoken} minutes spoken
              </p>
            </div>

            {/* Sub-breakdown metrics */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60 text-xs">
              <div className="p-2.5 rounded-lg bg-card/60 border border-border/40">
                <span className="text-muted-foreground block text-[11px]">Fluency & Rhythm</span>
                <span className="font-bold text-foreground">Band 7.0</span>
              </div>
              <div className="p-2.5 rounded-lg bg-card/60 border border-border/40">
                <span className="text-muted-foreground block text-[11px]">Lexical Resource</span>
                <span className="font-bold text-foreground">Band 6.5</span>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-4">
            <Link href="/speaking-practice">
              <Button className="w-full h-11 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-2">
                <Mic2 className="w-4 h-4" />
                Start Speaking Mock
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Overall Practice Volume Matrix (2 Columns) */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Writing Evaluations */}
          <div className="p-5 rounded-2xl bg-card border border-border/80 shadow-xs flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <PenTool className="w-5 h-5" />
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                Task 1 & 2
              </Badge>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Writing Evaluations
              </span>
              <div className="text-2xl font-black text-foreground mt-1 tabular-nums">
                {totalWritingEvaluations} Essays
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                AI feedback with grammar & coherence breakdown
              </p>
            </div>
            <Link href="/practice/cambridge">
              <Button variant="ghost" size="sm" className="w-full text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 justify-between">
                Practice Essay
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {/* Cambridge Section Tests */}
          <div className="p-5 rounded-2xl bg-card border border-border/80 shadow-xs flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                Books 1-19
              </Badge>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Cambridge Practice Tests
              </span>
              <div className="text-2xl font-black text-foreground mt-1 tabular-nums">
                {totalTestsTaken} Tests
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Listening & Reading real test passages
              </p>
            </div>
            <Link href="/practice/cambridge">
              <Button variant="ghost" size="sm" className="w-full text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 justify-between">
                Select Book
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {/* Full Mock Exams */}
          <div className="p-5 rounded-2xl bg-card border border-border/80 shadow-xs flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                Proctored
              </Badge>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Full Proctored Mocks
              </span>
              <div className="text-2xl font-black text-foreground mt-1 tabular-nums">
                {totalMockAttempts} Attempts
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Standard 2 hr 45 min exam simulation
              </p>
            </div>
            <Link href="/mock-tests">
              <Button variant="ghost" size="sm" className="w-full text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 justify-between">
                Take Full Mock
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {/* Total Practice Time */}
          <div className="p-5 rounded-2xl bg-card border border-border/80 shadow-xs flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                Logged
              </Badge>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Overall Practice Time
              </span>
              <div className="text-2xl font-black text-foreground mt-1 tabular-nums">
                {totalPracticeHours} Hours
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Target pace: 6.5 hours / week
              </p>
            </div>
            <div className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              On track for test day
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
