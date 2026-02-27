"use client";

import React from "react";
import { Sun, Moon, Laptop, Palette, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppearanceTabProps {
  theme: string | undefined;
  onThemeChange: (newTheme: string) => void;
}

export const AppearanceTab = ({ theme, onThemeChange }: AppearanceTabProps) => {
  const themes = [
    { id: "light", label: "Light Mode", icon: Sun, color: "bg-white text-slate-900 border-slate-200" },
    { id: "dark", label: "Dark Mode", icon: Moon, color: "bg-slate-950 text-white border-slate-800" },
    { id: "system", label: "System", icon: Laptop, color: "bg-gradient-to-br from-white to-slate-950 text-foreground border-slate-200/50" },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-foreground tracking-tight">Theme & Appearance</h2>
        <p className="text-muted-foreground">Personalize how IELTS Wallet looks on your device.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {themes.map((t) => (
          <button
            key={t.id}
            onClick={() => onThemeChange(t.id)}
            className={cn(
              "relative aspect-[4/5] rounded-[2rem] border-2 p-4 flex flex-col items-center justify-center gap-4 transition-all duration-500 group overflow-hidden",
              theme === t.id ? "border-primary ring-4 ring-primary/10 scale-105" : "border-border hover:border-primary/40",
              t.color
            )}
          >
            <div
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6",
                theme === t.id ? "bg-primary text-white" : "bg-muted/50"
              )}
            >
              <t.icon className="w-6 h-6" />
            </div>
            <p className="font-black text-xs uppercase tracking-widest">{t.label}</p>
            {theme === t.id && (
              <div className="absolute top-4 right-4 animate-in zoom-in-50 duration-300">
                <CheckCircle2 className="w-5 h-5 text-primary fill-white" />
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="bg-muted/30 rounded-[2rem] p-8 border border-border/50">
        <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          Preview
        </h4>
        <div className="space-y-4">
          <div className="h-4 w-3/4 bg-foreground/10 rounded-full" />
          <div className="h-4 w-1/2 bg-foreground/5 rounded-full" />
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="h-12 rounded-2xl bg-primary/20 border border-primary/20" />
            <div className="h-12 rounded-2xl bg-muted border border-border" />
          </div>
        </div>
      </div>
    </div>
  );
};
