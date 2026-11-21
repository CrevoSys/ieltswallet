"use client";

import React from "react";
import { User as UserIcon, Mail, Phone, Briefcase, Edit3, Save, Loader2, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface UserData {
  name: string;
  email: string;
  phone?: string;
  role?: string;
  bio?: string;
}

interface ProfileFormProps {
  userData: UserData | null;
  loading: boolean;
  saving: boolean;
  uploading: boolean;
  status: { type: "success" | "error"; message: string } | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ProfileForm = ({
  userData,
  loading,
  saving,
  uploading,
  status,
  onChange,
  onSubmit,
}: ProfileFormProps) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="relative">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <div className="absolute inset-0 w-12 h-12 border-4 border-primary/10 rounded-full" />
        </div>
        <p className="text-muted-foreground font-medium animate-pulse">Synchronizing profile data...</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      {status && (
        <div
          className={cn(
            "p-6 rounded-3xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500 shadow-lg relative z-20",
            status.type === "success"
              ? "bg-green-500/10 text-green-600 border border-green-500/20"
              : "bg-red-500/10 text-red-600 border border-red-500/20"
          )}
        >
          <div
            className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
              status.type === "success" ? "bg-green-500/20" : "bg-red-500/20"
            )}
          >
            {status.type === "success" ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <AlertCircle className="w-6 h-6" />
            )}
          </div>
          <div>
            <p className="font-bold text-lg leading-tight">
              {status.type === "success" ? "Success" : "Error Occurred"}
            </p>
            <p className="text-sm opacity-90">{status.message}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 profile-animate">
        <div className="space-y-3 group">
          <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1">
            Full Name
          </Label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50 group-focus-within:text-primary transition-colors">
              <UserIcon className="w-full h-full" />
            </div>
            <Input
              name="name"
              value={userData?.name || ""}
              onChange={onChange}
              placeholder="e.g. Abdullah Al Mamun"
              className="pl-12 h-14 rounded-2xl bg-muted/20 border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
            />
          </div>
        </div>

        <div className="space-y-3 group pointer-events-none opacity-60">
          <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
            Email Address
            <Badge variant="outline" className="text-[8px] py-0 h-4 border-muted-foreground/30">
              Locked
            </Badge>
          </Label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30">
              <Mail className="w-full h-full" />
            </div>
            <Input
              value={userData?.email || ""}
              readOnly
              className="pl-12 h-14 rounded-2xl bg-muted/10 border-dashed border-border/50 text-base font-medium cursor-not-allowed"
            />
          </div>
        </div>

        <div className="space-y-3 group">
          <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1">
            Phone Number
          </Label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50 group-focus-within:text-primary transition-colors">
              <Phone className="w-full h-full" />
            </div>
          <Input
            name="phone"
            value={userData?.phone || ""}
            onChange={onChange}
            placeholder="+880 1XXX-XXXXXX"
            className="pl-12 h-14 rounded-2xl bg-muted/20 border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
          />
        </div>
      </div>

      <div className="space-y-3 group pointer-events-none opacity-60">
        <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
          Current Role
        </Label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30">
            <Briefcase className="w-full h-full" />
          </div>
          <Input
            value={userData?.role || "Individual"}
            readOnly
            className="pl-12 h-14 rounded-2xl bg-muted/10 border-dashed border-border/50 text-base font-medium cursor-not-allowed"
          />
        </div>
      </div>
    </div>

    <div className="space-y-3 profile-animate group">
      <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1 flex justify-between">
        <span>Short Biography</span>
        <span className="text-[10px] lowercase font-medium">
          {userData?.bio?.length || 0} / 500 characters
        </span>
      </Label>
      <div className="relative">
        <Textarea
          name="bio"
          value={userData?.bio || ""}
          onChange={onChange}
          placeholder="Share your IELTS journey and goals with us..."
          className="min-h-[160px] rounded-3xl bg-muted/20 border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium p-6 resize-none"
        />
        <div className="absolute bottom-4 right-4 text-primary/20 group-focus-within:text-primary/10 transition-colors">
          <Edit3 className="w-12 h-12" />
        </div>
      </div>
    </div>

    <div className="pt-6 profile-animate">
      <Button
        type="submit"
        disabled={saving || uploading}
        className="w-full h-16 rounded-[1.5rem] bg-gradient-primary text-white shadow-[0_10px_30px_-10px_rgba(53,114,198,0.5)] hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_15px_40px_-10px_rgba(53,114,198,0.6)] transition-all duration-300 gap-3 font-black text-lg tracking-tight disabled:opacity-70 disabled:hover:scale-100"
      >
        {saving ? (
          <div className="flex items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Applying Changes...</span>
          </div>
        ) : (
          <>
            <Save className="w-6 h-6" />
            <span>Update Profile Information</span>
          </>
        )}
      </Button>
      <p className="text-center mt-6 text-xs text-muted-foreground font-medium flex items-center justify-center gap-2">
        <ShieldCheck className="w-3.5 h-3.5" />
        Your data is protected and stored securely.
      </p>
    </div>
  </form>
  );
};
