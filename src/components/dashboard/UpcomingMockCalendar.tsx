"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Plus, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  Award
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface UpcomingMockItem {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  location: string;
  countdownDays: number;
  status: string;
}

interface UpcomingMockCalendarProps {
  mocks: UpcomingMockItem[];
}

export function UpcomingMockCalendar({ mocks }: UpcomingMockCalendarProps) {
  const [selectedMock, setSelectedMock] = useState<string | null>(null);

  // Generate calendar days for current month (e.g. October 2026)
  const daysInMonth = 31;
  const startDayOffset = 3; // Thursday start for Oct 2026
  const activeEventDays = [6, 10, 15, 24];

  return (
    <div className="bg-card border border-border/80 rounded-2xl p-6 md:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-primary" />
            Exam Milestones & Mock Calendar
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Upcoming full tests, speaking mock slots, and official test venue countdown.
          </p>
        </div>

        <Link href="/mock-tests">
          <Button size="sm" className="rounded-xl font-semibold flex items-center gap-1.5 self-start sm:self-center shadow-xs">
            <Plus className="w-4 h-4" />
            Schedule New Mock
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mini Monthly Calendar Widget (5 cols) */}
        <div className="lg:col-span-5 p-4 rounded-xl border border-border/60 bg-muted/20 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-foreground">
            <span>October 2026</span>
            <span className="text-muted-foreground font-semibold">Test Schedule</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted-foreground pt-1">
            <span>Su</span>
            <span>Mo</span>
            <span>Tu</span>
            <span>We</span>
            <span>Th</span>
            <span>Fr</span>
            <span>Sa</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {/* Blank offsets */}
            {Array.from({ length: startDayOffset }).map((_, i) => (
              <span key={`blank-${i}`} className="h-8" />
            ))}

            {/* Days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const hasEvent = activeEventDays.includes(day);
              const isToday = day === 3;

              return (
                <div
                  key={day}
                  className={`h-8 rounded-lg flex flex-col items-center justify-center relative font-medium transition-colors ${
                    isToday
                      ? "bg-primary text-primary-foreground font-bold shadow-xs"
                      : hasEvent
                      ? "bg-primary/10 text-primary font-bold hover:bg-primary/20 cursor-pointer"
                      : "text-muted-foreground hover:bg-muted/60"
                  }`}
                  title={hasEvent ? `Scheduled test milestone on Day ${day}` : undefined}
                >
                  <span>{day}</span>
                  {hasEvent && !isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary absolute bottom-1" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary" /> Today
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary/40" /> Scheduled Milestone
            </span>
          </div>
        </div>

        {/* Right: Detailed Upcoming Events List (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          {mocks.map((item) => {
            const isOfficial = item.type === "official";

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isOfficial
                    ? "border-primary/40 bg-primary/5 dark:bg-primary/10"
                    : "border-border/60 bg-card hover:border-border"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-bold ${
                        isOfficial
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {isOfficial ? "Official IELTS Exam" : "Practice Mock"}
                    </Badge>
                    <span className="text-xs font-bold text-foreground">
                      {item.countdownDays} days left
                    </span>
                  </div>

                  <h4 className="font-bold text-sm sm:text-base text-foreground">
                    {item.title}
                  </h4>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1 font-medium">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      {item.date}
                    </span>
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {item.time}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] opacity-80">
                      <MapPin className="w-3.5 h-3.5" />
                      {item.location}
                    </span>
                  </div>
                </div>

                <div className="self-start sm:self-center shrink-0">
                  <Link href={isOfficial ? "/mock-tests" : item.type === "speaking" ? "/speaking-practice" : "/mock-tests"}>
                    <Button 
                      variant={isOfficial ? "default" : "outline"} 
                      size="sm" 
                      className="rounded-xl text-xs font-semibold h-9 px-3.5 shadow-xs"
                    >
                      {isOfficial ? "View Center Details" : "Enter Session"}
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
