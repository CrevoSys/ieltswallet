"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  BookOpen, 
  Headphones, 
  PenTool, 
  Mic2, 
  ArrowUpRight,
  Search,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface TestResultItem {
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
}

interface RecentPracticeListProps {
  results: TestResultItem[];
  isLoading?: boolean;
}

export function RecentPracticeList({ results, isLoading = false }: RecentPracticeListProps) {
  const [filterModule, setFilterModule] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredResults = results
    .filter((r) => filterModule === "all" || r.moduleId === filterModule)
    .filter((r) => 
      searchQuery === "" || 
      r.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.moduleId.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const getModuleConfig = (mod: string) => {
    switch (mod) {
      case "listening":
        return {
          icon: Headphones,
          color: "text-[#3572C6] dark:text-sky-400",
          bgColor: "bg-[#F1F6FC] dark:bg-sky-950/40",
          badgeColor: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 border-sky-200 dark:border-sky-800",
          progressColor: "bg-[#3572C6]",
        };
      case "reading":
        return {
          icon: BookOpen,
          color: "text-[#2E7D32] dark:text-emerald-400",
          bgColor: "bg-[#E8F5E9] dark:bg-emerald-950/40",
          badgeColor: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
          progressColor: "bg-[#2E7D32]",
        };
      case "writing":
        return {
          icon: PenTool,
          color: "text-[#234C88] dark:text-purple-400",
          bgColor: "bg-[#F1F6FC] dark:bg-purple-950/40",
          badgeColor: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border-purple-200 dark:border-purple-800",
          progressColor: "bg-[#234C88]",
        };
      case "speaking":
        return {
          icon: Mic2,
          color: "text-[#D97706] dark:text-amber-400",
          bgColor: "bg-[#FFF4D2] dark:bg-amber-950/40",
          badgeColor: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800",
          progressColor: "bg-[#D97706]",
        };
      default:
        return {
          icon: BookOpen,
          color: "text-primary",
          bgColor: "bg-primary/10",
          badgeColor: "bg-primary/10 text-primary border-primary/20",
          progressColor: "bg-primary",
        };
    }
  };

  const totalCompleted = results.length;
  const gradedResults = results.filter((r) => r.graded);
  const avgAccuracy = gradedResults.length > 0
    ? Math.round(gradedResults.reduce((acc, curr) => acc + curr.accuracyPercentage, 0) / gradedResults.length)
    : 0;
  const highestBand = gradedResults.length > 0
    ? Math.max(...gradedResults.map(r => r.bandScore))
    : 0;

  return (
    <div className="w-full bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 lg:p-7 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)] space-y-6">
      {/* Header with Title and Quick Metric Badges */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                Recent Cambridge Test History
                <Badge variant="outline" className="hidden sm:inline-flex text-[10px] font-bold text-primary bg-primary/10 border-primary/20">
                  Full Record
                </Badge>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Comprehensive score breakdown across Cambridge IELTS Volumes 1–19.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Ledger Stats & Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs">
            <span className="text-slate-500">Total Logged:</span>
            <span className="font-bold text-slate-900 dark:text-white">{totalCompleted} tests</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs">
            <span className="text-slate-500">Avg Accuracy:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{avgAccuracy}%</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs">
            <span className="text-slate-500">Highest Band:</span>
            <span className="font-bold text-primary">Band {highestBand}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Module Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-100/80 dark:bg-slate-900/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
          {["all", "reading", "listening", "writing", "speaking"].map((mod) => (
            <button
              key={mod}
              onClick={() => setFilterModule(mod)}
              className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all whitespace-nowrap ${
                filterModule === mod
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {mod === "all" ? "All Modules" : mod}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search test name or volume..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-8.5 pl-8.5 pr-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs text-foreground placeholder:text-slate-400 focus:outline-none focus:border-primary/50 transition-all"
          />
        </div>
      </div>

      {/* Table Section */}
      {isLoading ? (
        <div className="py-16 text-center text-sm text-slate-500">
          Loading practice records...
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-slate-50/50 dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto opacity-50" />
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
            No Cambridge practice records found matching this filter.
          </p>
          <Link href="/practice/cambridge">
            <Button size="sm" className="rounded-xl font-bold bg-gradient-primary text-white shadow-xs">
              Start New Cambridge Test
            </Button>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="pb-3.5 pl-3">Cambridge Volume & Test</th>
                <th className="pb-3.5 px-4">Section Module</th>
                <th className="pb-3.5 px-4 min-w-[180px]">Accuracy & Progress</th>
                <th className="pb-3.5 px-4">Raw Score</th>
                <th className="pb-3.5 px-4">Band Score</th>
                <th className="pb-3.5 px-4">Date Completed</th>
                <th className="pb-3.5 pr-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredResults.map((item) => {
                const config = getModuleConfig(item.moduleId);
                const Icon = config.icon;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors group">
                    {/* Book & Test Name */}
                    <td className="py-4 pl-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config.bgColor}`}>
                          <Icon className={`w-4 h-4 ${config.color}`} />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                            {item.bookTitle}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Volume {item.bookId.replace(/[^0-9]/g, "") || "19"} • Academic Exam
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Module Badge */}
                    <td className="py-4 px-4">
                      <Badge variant="outline" className={`capitalize font-bold text-xs px-2.5 py-0.5 rounded-full ${config.badgeColor}`}>
                        {item.moduleId}
                      </Badge>
                    </td>

                    {/* Accuracy Bar */}
                    <td className="py-4 px-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                            {item.graded ? `${item.accuracyPercentage}%` : "—"}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {!item.graded ? "Not graded" : item.accuracyPercentage >= 80 ? "High Mastery" : item.accuracyPercentage >= 60 ? "Moderate" : "Needs Review"}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${config.progressColor}`}
                            style={{ width: `${item.accuracyPercentage}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Raw Score */}
                    <td className="py-4 px-4 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                      <strong className="text-sm font-bold text-slate-900 dark:text-white">{item.graded ? item.score : "—"}</strong>
                      <span className="text-slate-400 ml-1">/ {item.totalQuestions}</span>
                    </td>

                    {/* Band Score Pill */}
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black bg-primary/10 text-primary border border-primary/20 tabular-nums shadow-2xs">
                        {item.graded ? `Band ${item.bandScore}` : "Not graded"}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {new Date(item.completedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Action Link */}
                    <td className="py-4 pr-3 text-right">
                      <Link href={`/practice/cambridge/${item.bookId}/${item.moduleId}/${item.testId}`}>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 px-3 text-xs font-bold rounded-xl border-slate-200/80 dark:border-slate-800 hover:border-primary hover:text-primary transition-all flex items-center gap-1.5 ml-auto shadow-2xs"
                        >
                          Review Test
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
