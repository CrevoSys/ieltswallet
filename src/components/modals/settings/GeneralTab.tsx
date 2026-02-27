"use client";

import React from "react";
import { Globe, Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const GeneralTab = () => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-foreground tracking-tight">General Preferences</h2>
        <p className="text-muted-foreground">Manage your basic account configurations and language.</p>
      </div>

      <div className="space-y-6">
        <div className="group bg-card rounded-[2rem] border border-border/50 p-6 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-lg">Platform Language</p>
                <p className="text-sm text-muted-foreground">Choose your preferred interface language</p>
              </div>
            </div>
            <Badge variant="outline" className="px-4 py-1.5 rounded-xl border-border font-bold text-xs uppercase tracking-wider">
              English (US)
            </Badge>
          </div>
        </div>

        <div className="group bg-card rounded-[2rem] border border-border/50 p-6 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-lg">Push Notifications</p>
                <p className="text-sm text-muted-foreground">Get updates on your progress and tests</p>
              </div>
            </div>
            <div className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 bg-primary">
              <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
