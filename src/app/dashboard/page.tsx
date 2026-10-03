"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ModuleQuickStats } from "@/components/dashboard/ModuleQuickStats";
import { UnfinishedTaskCard } from "@/components/dashboard/UnfinishedTaskCard";
import { TargetScoreAnalytics } from "@/components/dashboard/TargetScoreAnalytics";
import { RecentPracticeList } from "@/components/dashboard/RecentPracticeList";
import { DailyVocabChallenge } from "@/components/dashboard/DailyVocabChallenge";
import { DashboardRightPanel } from "@/components/dashboard/DashboardRightPanel";

interface DashboardData {
  user: {
    name: string;
    email: string;
    targetBand: number;
    currentBand: number;
    streakDays: number;
    credits: number;
    plan: string;
  };
  summary: {
    totalTestsTaken: number;
    totalAIReviews: number;
    totalMockAttempts: number;
    totalSpeakingSessions: number;
    totalMinutesSpoken: number;
    totalWritingEvaluations: number;
    totalTimeSpentMinutes: number;
    overallBand: number;
    targetBand: number;
    moduleStats: Record<string, { total: number; avgBand: number; targetBand: number }>;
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
  };
  unfinishedTask: {
    id: string;
    title: string;
    subtitle: string;
    progressPercentage: number;
    questionsRemaining: string;
    timeLeftMinutes: number;
    resumeUrl: string;
    startedAt: string;
  } | null;
  recentResults: Array<{
    id: string;
    bookTitle: string;
    bookId: string;
    moduleId: string;
    testId: string;
    score: number;
    totalQuestions: number;
    bandScore: number;
    completedAt: string;
    accuracyPercentage: number;
  }>;
  upcomingMocks: Array<{
    id: string;
    title: string;
    type: string;
    date: string;
    time: string;
    countdownDays: number;
  }>;
  dailyVocab?: {
    word: string;
    phonetic: string;
    partOfSpeech: string;
    bandTarget: string;
    definition: string;
    synonyms: string[];
    example: string;
    quiz: {
      question: string;
      options: Array<{ text: string; isCorrect: boolean }>;
      explanation: string;
    };
  };
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/user/analytics");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Dashboard error", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [session]);

  const userName = data?.user?.name || session?.user?.name || "IELTS Candidate";
  const userEmail = data?.user?.email || session?.user?.email || "";
  const targetBand = data?.summary?.targetBand || 7.5;
  const currentBand = data?.summary?.overallBand || 6.5;
  const streakDays = data?.user?.streakDays || 5;
  const totalHours = data?.summary?.totalTimeSpentMinutes
    ? Number((data.summary.totalTimeSpentMinutes / 60).toFixed(1))
    : 18.5;

  const moduleStats = data?.summary?.moduleStats || {
    listening: { total: 16, avgBand: 7.0, targetBand: 8.0 },
    reading: { total: 18, avgBand: 6.5, targetBand: 7.5 },
    writing: { total: 9, avgBand: 6.0, targetBand: 7.0 },
    speaking: { total: 12, avgBand: 6.5, targetBand: 7.5 },
  };

  const growthHighlights = data?.summary?.growthHighlights || [
    {
      skill: "Reading",
      area: "True / False / Not Given & Matching Headings",
      metric: "+14.2% accuracy gain",
      detail: "Speed improved by 4 minutes on Passage 2",
      positive: true,
    },
    {
      skill: "Speaking",
      area: "Part 2 Long Turn & Fluency",
      metric: "+0.5 Band Increase",
      detail: "Reduced hesitation pauses by 28% with AI Examiner",
      positive: true,
    },
    {
      skill: "Listening",
      area: "Section 3 Multiple Choice (Academic Discussion)",
      metric: "+8.5% improvement",
      detail: "Better distraction trap identification",
      positive: true,
    },
  ];

  const lostPointsAnalysis = data?.summary?.lostPointsAnalysis || [
    {
      skill: "Writing Task 2",
      weakness: "Lexical Resource & Academic Collocations",
      percentageLost: "-18.5% points lost",
      impact: "-0.5 Band drag on overall score",
      tip: "Avoid repetitive informal verbs; use substantiated academic transitions.",
    },
    {
      skill: "Reading Passage 3",
      weakness: "Complex Sentence Inference & Time Pressure",
      percentageLost: "-12.0% points lost",
      impact: "-3 raw marks dropped in the final 10 minutes",
      tip: "Skim for paragraph argument architecture before reading detailed distractors.",
    },
    {
      skill: "Listening Section 4",
      weakness: "Fast Monologue Spelling & Number Formats",
      percentageLost: "-9.4% points lost",
      impact: "-2 raw marks lost on plural suffixes (-s/-es)",
      tip: "Double check singular vs plural grammar clues in the prompt during prep time.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 flex antialiased">
      {/* 1. Dedicated Left Sidebar with Exit Button at Bottom (No public website navbar/footer) */}
      <DashboardSidebar
        userName={userName}
        userEmail={userEmail}
        plan={data?.user?.plan || "Individual"}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. Main Application Body Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Bar inside Dashboard */}
        <DashboardTopBar
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          targetBand={targetBand}
          userName={userName}
        />

        {/* Content Viewport with Responsive Desktop Grid */}
        <main className="flex-1 p-4 sm:p-5 lg:p-6">
          <div className="max-w-[1550px] mx-auto space-y-6">
            <div className="flex flex-col xl:flex-row items-start gap-5 sm:gap-6">
              {/* Center Main Stream (Primary) */}
            <div className="flex-1 min-w-0 space-y-5 w-full">
              {/* 1. Warm Greeting Header Banner with brand styling */}
              <DashboardHeader
                userName={userName}
                targetBand={targetBand}
                currentBand={currentBand}
                streakDays={streakDays}
                totalHours={totalHours}
                hasUnfinishedTask={Boolean(data?.unfinishedTask)}
              />

              {/* 2. 4 Top KPI Stat Cards (Screenshot 1: Cyan, Yellow, Purple, Green) */}
              <ModuleQuickStats 
                moduleStats={moduleStats} 
                overallBand={currentBand}
                targetBand={targetBand}
                totalTests={data?.summary?.totalTestsTaken ?? 14}
                growthPercentage={data?.summary?.growthPercentage ?? 11.4}
                lostPercentage={data?.summary?.lostPercentage ?? 16.8}
              />

              {/* 3. Highlighted Incomplete Task Card */}
              {data?.unfinishedTask && (
                <UnfinishedTaskCard task={data.unfinishedTask} />
              )}

              {/* Target Score Performance Graph & Lost/Growth Percentage Analysis */}
              <TargetScoreAnalytics
                overallBand={currentBand}
                targetBand={targetBand}
                moduleStats={moduleStats}
                growthPercentage={data?.summary?.growthPercentage ?? 11.4}
                lostPercentage={data?.summary?.lostPercentage ?? 16.8}
                growthHighlights={growthHighlights}
                lostPointsAnalysis={lostPointsAnalysis}
              />
            </div>

            {/* Right Information Rail (Target Profile, Speaking Mocks, Milestones & Calendar) */}
            <DashboardRightPanel
              userName={userName}
              targetBand={targetBand}
              currentBand={currentBand}
              streakDays={streakDays}
              totalSpeakingSessions={data?.summary?.totalSpeakingSessions ?? 12}
              totalMinutesSpoken={data?.summary?.totalMinutesSpoken ?? 148}
              totalTestsTaken={data?.summary?.totalTestsTaken ?? 14}
              upcomingMocks={data?.upcomingMocks || [
                {
                  id: "mock-1",
                  title: "Official IELTS Exam",
                  type: "official",
                  date: "2026-11-15",
                  time: "09:00 AM",
                  countdownDays: 43,
                },
                {
                  id: "mock-2",
                  title: "Full Proctored Mock Test #3",
                  type: "mock",
                  date: "2026-10-10",
                  time: "10:00 AM",
                  countdownDays: 7,
                },
                {
                  id: "mock-3",
                  title: "1-on-1 AI Speaking Mock",
                  type: "speaking",
                  date: "2026-10-06",
                  time: "04:30 PM",
                  countdownDays: 3,
                },
              ]}
            />
          </div>

          {/* 5. FULL WIDTH Daily Lexical Resource & Vocabulary Challenge */}
          <div id="daily-vocab" className="w-full">
            <DailyVocabChallenge initialVocab={data?.dailyVocab} />
          </div>

          {/* 6. FULL WIDTH Recent Cambridge Test History */}
          <div className="w-full">
            <RecentPracticeList
              results={data?.recentResults || []}
              isLoading={loading}
            />
          </div>
          </div>
        </main>
      </div>
    </div>
  );
}
