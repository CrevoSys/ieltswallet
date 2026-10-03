"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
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
import { Badge } from "@/components/ui/badge";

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
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-card border-r border-border/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 h-screen ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top & Nav section with smooth scroll */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Logo Header */}
          <div className="flex items-center justify-between pb-1">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center p-2 group-hover:bg-primary/15 transition-colors">
                <Image
                  src="/assets/logo.png"
                  width={22}
                  height={22}
                  alt="IELTS Wallet"
                  className="w-auto h-auto"
                />
              </div>
              <div>
                <span className="font-extrabold text-sm tracking-tight text-foreground block">
                  IELTS WALLET
                </span>
                <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground block -mt-0.5">
                  Student Portal
                </span>
              </div>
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
            <Button className="w-full h-10 rounded-xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-bold shadow-xs flex items-center justify-center gap-2 text-xs transition-all">
              <Plus className="w-4 h-4" />
              Start New Test
            </Button>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 px-3 pb-1 block">
              Navigation
            </span>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-all ${
                    item.active
                      ? "bg-primary/10 text-primary border border-primary/20 shadow-xs font-bold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${item.active ? "text-primary" : "text-muted-foreground"}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <Badge
                      variant="outline"
                      className={`text-[9px] px-1.5 py-0 rounded-md font-bold ${
                        item.active
                          ? "bg-primary/15 text-primary border-primary/30"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Target Countdown Progress Widget in Sidebar */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80 space-y-2 mt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-primary" />
                Target Exam
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                43d left
              </span>
            </div>
            <div className="text-[11px] text-muted-foreground font-medium">
              Nov 15, 2026 • Target: Band 7.5
            </div>
            <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-primary rounded-full w-[72%]" />
            </div>
          </div>
        </div>

        {/* Bottom Section: User Profile & Exit Button */}
        <div className="p-3 border-t border-border/80 space-y-2.5 bg-card shrink-0 pb-5">
          {/* User Profile Mini Snippet */}
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-muted/40 border border-border/60">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-xs text-foreground truncate">
                {userName}
              </div>
              <div className="text-[10px] text-muted-foreground truncate">
                {userEmail || `${plan} Plan`}
              </div>
            </div>
          </div>

          {/* EXIT DASHBOARD BUTTON */}
          <Link href="/" className="block">
            <Button
              variant="outline"
              className="w-full h-9 rounded-xl font-bold border-border/80 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:border-rose-300 dark:hover:border-rose-800/40 transition-all flex items-center justify-center gap-2 text-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit Dashboard
            </Button>
          </Link>
        </div>
      </aside>
    </>
  );
}
