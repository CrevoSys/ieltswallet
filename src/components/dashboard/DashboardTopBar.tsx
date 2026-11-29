"use client";

import React from "react";
import { Search, Bell, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

interface DashboardTopBarProps {
  onOpenMobileSidebar: () => void;
  targetBand?: number;
  userName?: string;
}

const iconBtn =
  "relative w-10 h-10 rounded-xl bg-card border border-slate-200/70 dark:border-white/[0.06] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors";

export function DashboardTopBar({
  onOpenMobileSidebar,
  userName = "Student",
}: DashboardTopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#F6F8FB]/90 dark:bg-background/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center gap-3">
      <button
        onClick={onOpenMobileSidebar}
        className={`${iconBtn} lg:hidden`}
        aria-label="Open menu"
      >
        <Menu className="w-4 h-4" />
      </button>

      <div className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          aria-label="Search"
          placeholder="Search tests, essays, topics…"
          className="w-full h-10 pl-10 pr-4 rounded-xl bg-card border border-slate-200/70 dark:border-white/[0.06] text-sm text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <button className={iconBtn} aria-label="Notifications">
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-primary absolute top-2.5 right-2.5 ring-2 ring-card" />
        </button>
        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-semibold text-sm flex items-center justify-center">
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
