"use client";

import React from "react";
import { 
  Search, 
  Bell, 
  Menu, 
  Calendar as CalendarIcon,
  Target
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface DashboardTopBarProps {
  onOpenMobileSidebar: () => void;
  targetBand?: number;
  userName?: string;
}

export function DashboardTopBar({
  onOpenMobileSidebar,
  targetBand = 7.5,
  userName = "Student",
}: DashboardTopBarProps) {
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/95 backdrop-blur-md border-b border-border/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger & Page Identifier */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl border border-border/80 hover:bg-muted text-muted-foreground"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="hidden sm:block">
          <h2 className="text-base font-extrabold text-foreground tracking-tight">
            Student Overview
          </h2>
          <span className="text-[11px] text-muted-foreground block -mt-0.5">
            Individual Preparation Workspace
          </span>
        </div>
      </div>

      {/* Middle: Clean Search input like Screenshot 1 */}
      <div className="flex-1 max-w-sm sm:max-w-md mx-2">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Cambridge tests, essays, speaking topics..."
            className="w-full h-9.5 pl-9.5 pr-4 rounded-full bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:bg-card transition-all"
          />
        </div>
      </div>

      {/* Right: Date, Target Badge, ThemeToggle, Notification, Avatar */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Date Display */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground font-semibold px-3 py-1.5 rounded-full bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <CalendarIcon className="w-3.5 h-3.5 text-primary" />
          <span>{currentDate}</span>
        </div>

        {/* Target Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary">
          <Target className="w-3.5 h-3.5" />
          <span>Target Band {targetBand}</span>
        </div>

        {/* Theme Switcher */}
        <ThemeToggle />

        {/* Notifications Icon with Indicator */}
        <button
          className="relative p-2 rounded-full border border-border/80 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-primary absolute top-1.5 right-1.5 ring-2 ring-background" />
        </button>

        {/* User Mini Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-primary text-white font-bold text-xs flex items-center justify-center shadow-xs">
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
