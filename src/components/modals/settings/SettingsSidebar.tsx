"use client";

import React from "react";
import { Settings, CircleDot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface SidebarTab {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface SettingsSidebarProps<T extends string> {
  tabs: readonly SidebarTab[];
  activeTab: T;
  setActiveTab: (id: T) => void;
  session: {
    user?: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string | null;
      credits?: number;
      plan?: string;
      renewalDate?: Date;
      createdAt?: string | Date;
    };
  } | null;
  onClose: () => void;
}

export const SettingsSidebar = <T extends string>({
  tabs,
  activeTab,
  setActiveTab,
  session,
  onClose,
}: SettingsSidebarProps<T>) => {
  return (
    <div className="w-full md:w-80 bg-muted/30 border-r border-border/50 p-8 flex flex-col gap-8 relative z-10">
      <div className="space-y-2">
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
          <Settings className="w-6 h-6" />
        </div>
        <h3 className="text-2xl font-black text-foreground tracking-tight">Settings</h3>
        <p className="text-sm text-muted-foreground font-medium">Configure your experience</p>
      </div>

      <nav className="flex flex-col gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as T)}
            className={cn(
              "settings-tab flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 font-bold text-sm",
              activeTab === tab.id
                ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-white" : "text-primary/60")} />
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-4 pt-8 border-t border-border/50 w-full">
        <div className="bg-background rounded-2xl p-4 border border-border/40">
          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-2">Member Since</p>
          <div className="flex items-center gap-2">
            <CircleDot className="w-3 h-3 text-green-500" />
            <p className="text-xs font-bold">
              {session?.user?.createdAt
                ? new Date(session.user.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })
                : "March 2024"}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full rounded-2xl h-12 border-border/50 hover:bg-background shadow-sm font-bold text-sm bg-background"
          onClick={onClose}
        >
          Back to App
        </Button>
      </div>
    </div>
  );
};
