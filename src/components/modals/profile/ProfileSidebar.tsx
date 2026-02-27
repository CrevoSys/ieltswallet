"use client";

import React from "react";
import { User as UserIcon, Camera, Loader2, ShieldCheck, Zap, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface UserData {
  name: string;
  email: string;
  image: string;
  role?: string;
  credits?: number;
  createdAt?: string;
  plan?: string;
}

interface ProfileSidebarProps {
  userData: UserData | null;
  uploading: boolean;
  onImageClick: () => void;
  onUpgradeClick: () => void;
  onClose: () => void;
}

export const ProfileSidebar = ({
  userData,
  uploading,
  onImageClick,
  onUpgradeClick,
  onClose,
}: ProfileSidebarProps) => {
  return (
    <div className="w-full md:w-80 bg-muted/30 border-r border-border/50 p-8 flex flex-col items-center text-center gap-6 relative z-10">
      <div className="relative group">
        <div className="w-32 h-32 rounded-[2rem] overflow-hidden ring-4 ring-primary/20 ring-offset-4 ring-offset-background group-hover:ring-primary/40 transition-all duration-500 transform group-hover:scale-105 group-hover:rotate-3 shadow-2xl">
          {userData?.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={userData.image}
              alt="Profile"
              className="object-cover w-full h-full"
              style={{ width: "100%", height: "100%" }}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "https://ui-avatars.com/api/?name=" + (userData.name || "User");
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
              <UserIcon className="w-14 h-14 text-primary/40" />
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onImageClick}
          disabled={uploading}
          className="absolute -bottom-2 -right-2 p-3 bg-gradient-primary text-white rounded-2xl shadow-xl border-4 border-background hover:scale-110 active:scale-95 transition-all duration-300 disabled:opacity-50 z-10"
        >
          <Camera className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2 w-full">
        <h3 className="text-2xl font-black text-foreground tracking-tight profile-animate">
          {userData?.name || "User Profile"}
        </h3>
        <div className="flex items-center justify-center gap-2 profile-animate">
          <Badge
            variant="secondary"
            className="px-3 py-1 rounded-lg bg-primary/10 text-primary border-none font-bold text-[10px] uppercase tracking-wider"
          >
            {userData?.plan || "Free"} Member
          </Badge>
          <Badge
            variant="outline"
            className="px-3 py-1 rounded-lg border-border font-bold text-[10px] uppercase tracking-wider flex items-center gap-1"
          >
            <ShieldCheck className="w-3 h-3 text-green-500" />
            Verified
          </Badge>
        </div>
      </div>

      <div className="w-full space-y-3 pt-4 border-t border-border/50 profile-animate">
        <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border/40 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Zap className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest leading-none mb-1">
                Credits
              </p>
              <p className="text-sm font-bold text-foreground">{userData?.credits || 0}</p>
            </div>
          </div>
          <Button
            size="sm"
            className="h-8 px-3 rounded-xl bg-gradient-primary text-white border-none text-[10px] font-black uppercase tracking-wider shadow-sm transition-all hover:scale-105 active:scale-95"
            onClick={onUpgradeClick}
          >
            Upgrade
          </Button>
        </div>

        <div className="flex items-center gap-3 p-4 bg-background rounded-2xl border border-border/40 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest leading-none mb-1">
              Joined
            </p>
            <p className="text-xs font-bold text-foreground">
              {userData?.createdAt
                ? new Date(userData.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })
                : "Mar 2024"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-auto w-full profile-animate">
        <Button
          variant="outline"
          className="w-full rounded-2xl h-12 border-border/50 hover:bg-background shadow-sm font-bold text-sm bg-background"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </div>
  );
};
