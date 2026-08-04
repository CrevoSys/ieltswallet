"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Trophy,
  BookOpen,
  Headphones,
  PenTool,
  Mic2,
  Sparkles,
  ArrowRight,
  BarChart3,
  Clock,
  CheckCircle2,
  Award,
  Flame,
  LayoutDashboard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AnalyticsData {
  summary: {
    totalTestsTaken: number;
    totalAIReviews: number;
    totalMockAttempts: number;
    totalTimeSpentMinutes: number;
    moduleStats: Record<string, { total: number; avgBand: number }>;
  };
  recentResults: Array<{
    id: string;
    bookId: string;
    moduleId: string;
    testId: string;
    score: number;
    totalQuestions: number;
    bandScore: number;
    completedAt: string;
  }>;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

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
    if (session) {
      fetchAnalytics();
    } else {
      setLoading(false);
    }
  }, [session]);

  const moduleStats = data?.summary?.moduleStats || {
    listening: { total: 0, avgBand: 0 },
    reading: { total: 0, avgBand: 0 },
    writing: { total: 0, avgBand: 0 },
    speaking: { total: 0, avgBand: 0 },
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-7xl space-y-10">
          
          {/* Welcome Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-card border border-border p-8 rounded-[32px] shadow-xl relative overflow-hidden">
            <div className="space-y-2 relative z-10">
              <Badge className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 font-bold text-xs rounded-full inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Student Dashboard
              </Badge>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight">
                Welcome back, <span className="text-transparent bg-clip-text bg-gradient-primary">{session?.user?.name || "IELTS Learner"}</span>!
              </h1>
              <p className="text-muted-foreground text-sm font-medium">
                Track your band scores, practice metrics, and AI evaluation feedback.
              </p>
            </div>

            <div className="flex gap-3 flex-wrap relative z-10">
              <Link href="/practice/cambridge">
                <Button className="bg-gradient-primary hover:bg-gradient-primary-hover text-white font-bold h-12 px-6 rounded-2xl shadow-lg shadow-primary/20">
                  Start Practice
                </Button>
              </Link>
              <Link href="/mock-tests">
                <Button variant="outline" className="h-12 px-6 rounded-2xl font-bold border-2">
                  Take Mock Test
                </Button>
              </Link>
            </div>
          </div>

          {/* Core Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 rounded-[28px] bg-card border border-border flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Headphones className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Listening Avg</p>
                <h3 className="text-2xl font-black">Band {moduleStats.listening.avgBand || "N/A"}</h3>
                <p className="text-xs text-muted-foreground">{moduleStats.listening.total} tests completed</p>
              </div>
            </Card>

            <Card className="p-6 rounded-[28px] bg-card border border-border flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Reading Avg</p>
                <h3 className="text-2xl font-black">Band {moduleStats.reading.avgBand || "N/A"}</h3>
                <p className="text-xs text-muted-foreground">{moduleStats.reading.total} tests completed</p>
              </div>
            </Card>

            <Card className="p-6 rounded-[28px] bg-card border border-border flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <PenTool className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Writing Avg</p>
                <h3 className="text-2xl font-black">Band {moduleStats.writing.avgBand || "N/A"}</h3>
                <p className="text-xs text-muted-foreground">{moduleStats.writing.total} tests completed</p>
              </div>
            </Card>

            <Card className="p-6 rounded-[28px] bg-card border border-border flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Mic2 className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Speaking Avg</p>
                <h3 className="text-2xl font-black">Band {moduleStats.speaking.avgBand || "N/A"}</h3>
                <p className="text-xs text-muted-foreground">{moduleStats.speaking.total} tests completed</p>
              </div>
            </Card>
          </div>

          {/* Recent Submissions */}
          <Card className="p-8 rounded-[32px] bg-card border border-border space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                Recent Test History
              </h3>
            </div>

            {loading ? (
              <p className="text-sm text-muted-foreground">Loading recent test results...</p>
            ) : !data?.recentResults || data.recentResults.length === 0 ? (
              <div className="text-center py-10 space-y-4">
                <p className="text-muted-foreground font-medium">No practice tests completed yet.</p>
                <Link href="/practice/cambridge">
                  <Button className="bg-gradient-primary text-white rounded-xl">Start Your First Test</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {data.recentResults.map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-base capitalize">
                        {item.bookId.replace("book", "Cambridge Book ")} - {item.moduleId} Test {item.testId.replace("test", "")}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {new Date(item.completedAt).toLocaleDateString()} • {item.score}/{item.totalQuestions} Questions Correct
                      </p>
                    </div>
                    <Badge className="bg-primary/10 text-primary border border-primary/20 text-sm font-black px-4 py-1.5 rounded-full">
                      Band {item.bandScore}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>
      </main>

      <Footer />
    </div>
  );
}
