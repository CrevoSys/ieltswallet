"use client";

import React from "react";
import Link from "next/link";
import ThemeLogo from "@/components/ThemeLogo";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Mic2,
  Award,
  BookMarked,
  Calendar,
  LogOut,
  Plus,
  Target,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardSidebarProps {
  userName: string;
  userEmail?: string;
  userImage?: string;
  plan?: string;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export function DashboardSidebar({
  userName,
  userEmail,
  plan = "Individual",
  isOpenMobile = false,
  onCloseMobile,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      label: "Cambridge Practice",
      href: "/practice/cambridge",
      icon: BookOpen,
      badge: "Books 1-19",
      active: pathname.startsWith("/practice/cambridge"),
    },
    {
      label: "AI Speaking Hub",
      href: "/speaking-practice",
      icon: Mic2,
      badge: "Live AI",
      active: pathname.startsWith("/speaking-practice"),
    },
    {
      label: "Full Mock Tests",
      href: "/mock-tests",
      icon: Award,
      active: pathname.startsWith("/mock-tests"),
    },
    {
      label: "Daily Vocab Forge",
      href: "#daily-vocab",
      icon: BookMarked,
      active: false,
    },
    {
      label: "Test Calendar",
      href: "#upcoming-schedule",
      icon: Calendar,
      active: false,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-card border-r border-slate-200/70 dark:border-white/[0.06] flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 h-screen ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top & Nav section with smooth scroll */}
        <div className="flex-1 overflow-y-auto px-4 pt-5 pb-4 space-y-6">
          {/* Logo Header */}
          <div className="flex items-center justify-between pb-1">
            <Link href="/" className="flex items-center group px-1">
              <ThemeLogo sizes="96px" className="h-9 w-auto" />
            </Link>

            {/* Mobile close button */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-muted"
              aria-label="Close Sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Start Button */}
          <Link href="/practice/cambridge" className="block">
            <Button className="w-full h-10 rounded-xl bg-primary hover:bg-primary/90 active:scale-[0.98] text-white font-semibold flex items-center justify-center gap-2 text-sm transition-all">
              <Plus className="w-4 h-4" />
              Start New Test
            </Button>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-0.5">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 px-3 pb-2 block">
              Menu
            </span>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`relative flex items-center justify-between px-3 h-10 rounded-xl font-medium text-sm transition-colors ${
                    item.active
                      ? "bg-primary/[0.08] text-primary before:absolute before:-left-4 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-primary"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-[18px] h-[18px] ${item.active ? "text-primary" : "text-slate-400 dark:text-slate-500"}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Target Countdown Progress Widget in Sidebar */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-primary" />
                Target Exam
              </span>
              <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-primary/10 text-primary">
                43d left
              </span>
            </div>
            <div className="text-[11px] text-muted-foreground font-medium">
              Nov 15, 2026 • Target: Band 7.5
            </div>
            <div className="w-full h-1.5 bg-slate-200/80 dark:bg-white/[0.08] rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full w-[72%]" />
            </div>
          </div>
        </div>

        {/* Bottom Section: User Profile & Exit Button */}
        <div className="p-4 border-t border-slate-200/70 dark:border-white/[0.06] space-y-2 bg-card shrink-0">
          {/* User Profile Mini Snippet */}
          <div className="flex items-center gap-3 px-1 py-1">
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                {userName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {userEmail || `${plan} Plan`}
              </div>
            </div>
          </div>

          {/* EXIT DASHBOARD BUTTON */}
          <Link href="/" className="block">
            <Button
              variant="ghost"
              className="w-full h-10 rounded-xl font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors flex items-center justify-start gap-3 px-3 text-sm"
            >
              <LogOut className="w-[18px] h-[18px]" />
              Exit Dashboard
            </Button>
          </Link>
        </div>
      </aside>
    </>
  );
}
