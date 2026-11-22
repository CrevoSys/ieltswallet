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
import { StudyPlanCard } from "@/components/dashboard/StudyPlanCard";

interface DashboardData {
  user: {
    name: string;
    email: string;
    targetBand: number;
    examDate?: string | null;
    studyDuration?: string | null;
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
    weeklyActivity: Array<{ day: string; tests: number; band: number }>;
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
    graded?: boolean;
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
  const currentBand = data?.summary?.overallBand ?? 0;
  const streakDays = data?.user?.streakDays ?? 0;
  const totalHours = Number(((data?.summary?.totalTimeSpentMinutes ?? 0) / 60).toFixed(1));

  const emptyModule = (targetBand: number) => ({ total: 0, avgBand: 0, targetBand });
  const moduleStats = data?.summary?.moduleStats || {
    listening: emptyModule(8.0),
    reading: emptyModule(7.5),
    writing: emptyModule(7.0),
    speaking: emptyModule(7.5),
  };
  const growthHighlights = data?.summary?.growthHighlights || [];
  const lostPointsAnalysis = data?.summary?.lostPointsAnalysis || [];
  const weeklyActivity = data?.summary?.weeklyActivity || [];

  return (
    <div className="min-h-screen bg-[#F6F8FB] dark:bg-background text-slate-900 dark:text-slate-100 flex antialiased">
      {/* 1. Dedicated Left Sidebar with Exit Button at Bottom (No public website navbar/footer) */}
      <DashboardSidebar
        userName={userName}
        userEmail={userEmail}
        plan={data?.user?.plan || "Individual"}
        examDate={data?.user?.examDate}
        targetBand={targetBand}
        onExamDateChange={(examDate) =>
          setData((d) => (d ? { ...d, user: { ...d.user, examDate } } : d))
        }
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
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-2 pb-10">
          <div className="max-w-[1440px] mx-auto space-y-4">
            <div className="flex flex-col xl:flex-row items-start xl:items-stretch gap-4">
              {/* Center Main Stream (Primary) */}
            <div className="flex-1 min-w-0 w-full flex flex-col gap-4">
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
                totalTests={data?.summary?.totalTestsTaken ?? 0}
                totalHours={totalHours}
                growthPercentage={data?.summary?.growthPercentage ?? 0}
                lostPercentage={data?.summary?.lostPercentage ?? 0}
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
                growthPercentage={data?.summary?.growthPercentage ?? 0}
                lostPercentage={data?.summary?.lostPercentage ?? 0}
                growthHighlights={growthHighlights}
                lostPointsAnalysis={lostPointsAnalysis}
                weeklyActivity={weeklyActivity}
              />

              <StudyPlanCard
                moduleStats={moduleStats}
                targetBand={targetBand}
                duration={data?.user?.studyDuration}
                examDate={data?.user?.examDate}
              />

              {/* Fills the column down to the right rail's height */}
              <RecentPracticeList
                results={data?.recentResults || []}
                isLoading={loading}
              />
            </div>

            {/* Right Information Rail (Target Profile, Speaking Mocks, Milestones & Calendar) */}
            <DashboardRightPanel
              userName={userName}
              targetBand={targetBand}
              currentBand={currentBand}
              streakDays={streakDays}
              totalSpeakingSessions={data?.summary?.totalSpeakingSessions ?? 0}
              totalMinutesSpoken={data?.summary?.totalMinutesSpoken ?? 0}
              totalTestsTaken={data?.summary?.totalTestsTaken ?? 0}
              upcomingMocks={data?.upcomingMocks || []}
            />
          </div>

          {/* 5. FULL WIDTH Daily Lexical Resource & Vocabulary Challenge */}
          <div id="daily-vocab" className="w-full">
            <DailyVocabChallenge initialVocab={data?.dailyVocab} />
          </div>

          </div>
        </main>
      </div>
    </div>
  );
}
