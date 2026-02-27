"use client";

import React from "react";
import { Monitor, Smartphone, Globe, CircleDot, Trash2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Device {
  id: string;
  name: string;
  type: "desktop" | "mobile";
  location: string;
  lastActive: string;
  isCurrent: boolean;
  browser: string;
}

interface DevicesTabProps {
  devices: Device[];
  onRemoveDevice: (id: string) => void;
}

export const DevicesTab = ({ devices, onRemoveDevice }: DevicesTabProps) => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-foreground tracking-tight">Active Sessions</h2>
        <p className="text-muted-foreground">Manage your active sessions across different devices.</p>
      </div>

      <div className="space-y-4">
        {devices.map((device) => (
          <div
            key={device.id}
            className={cn(
              `device-item-${device.id} p-6 rounded-[2rem] border border-border/50 bg-card transition-all duration-300 flex items-center justify-between group overflow-hidden relative`,
              device.isCurrent ? "ring-2 ring-primary/20 border-primary/20" : "hover:shadow-lg hover:shadow-primary/5"
            )}
          >
            <div className="flex items-center gap-6 relative z-10">
              <div
                className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0",
                  device.type === "desktop" ? "bg-blue-500/10 text-blue-500" : "bg-purple-500/10 text-purple-500"
                )}
              >
                {device.type === "desktop" ? <Monitor className="w-7 h-7" /> : <Smartphone className="w-7 h-7" />}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-lg">{device.name}</h4>
                  {device.isCurrent && (
                    <Badge
                      variant="secondary"
                      className="bg-primary/10 text-primary border-none rounded-lg text-[10px] font-black uppercase"
                    >
                      Current Device
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                  <span className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> {device.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CircleDot className="w-3.5 h-3.5" /> {device.browser}
                  </span>
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                  {device.lastActive}
                </p>
              </div>
            </div>

            <div className="relative z-10">
              {!device.isCurrent && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveDevice(device.id)}
                  className="w-12 h-12 rounded-2xl hover:bg-red-500/10 hover:text-red-500 text-muted-foreground group/btn transition-all"
                >
                  <Trash2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                </Button>
              )}
              {device.isCurrent && (
                <Badge
                  variant="outline"
                  className="border-green-500/30 text-green-600 bg-green-500/5 px-3 py-1 rounded-xl font-bold"
                >
                  Secure
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6 border-t border-border/50">
        <Button
          variant="outline"
          className="w-full h-14 rounded-2xl border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 font-bold gap-3"
        >
          <LogOut className="w-5 h-5" />
          Sign Out from All Other Devices
        </Button>
      </div>
    </div>
  );
};
