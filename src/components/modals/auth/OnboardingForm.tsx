"use client";

import React from "react";
import { BookOpen, GraduationCap, Globe2, Calendar, Building2, Users, Target, FileText, CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface OnboardingData {
  testType: string;
  targetBand: string;
  examDate: string;
  learningType: string;
  currentEducation: string;
  targetCountry: string;
  targetLearningLength: string;
  instituteName: string;
  estimatedStudents: string;
}

interface OnboardingFormProps {
  role: "Individual" | "Institute";
  onboardingData: OnboardingData;
  setOnboardingData: (data: OnboardingData) => void;
  onBack?: () => void;
  onSubmit: () => void;
  isLoading: boolean;
  error: string;
}

export const OnboardingForm = ({
  role,
  onboardingData,
  setOnboardingData,
  onBack,
  onSubmit,
  isLoading,
  error,
}: OnboardingFormProps) => {
  const updateData = (field: keyof OnboardingData, value: string) => {
    setOnboardingData({ ...onboardingData, [field]: value });
  };

  return (
    <div className="w-full">
      <div className="mb-6 sm:mb-8 onboarding-item">
        {onBack && (
          <button
            onClick={onBack}
            className="text-xs sm:text-sm font-bold text-blue-600 hover:underline mb-3 sm:mb-4 flex items-center"
          >
            ← Back to role
          </button>
        )}
        <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-1 sm:mb-2 tracking-tight">Tell us more</h2>
        <p className="text-sm sm:text-base text-muted-foreground font-medium">Help us personalize your experience.</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 text-red-500 rounded-2xl font-bold text-sm border border-red-500/20 italic onboarding-item">
          * {error}
        </div>
      )}

      <div className="space-y-4 sm:space-y-5">
        {role === "Individual" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 onboarding-item">
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="ob-test-type" className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" /> IELTS Test
                </label>
                <select
                  id="ob-test-type"
                  className="w-full h-12 sm:h-14 px-4 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium bg-card appearance-none text-sm sm:text-base"
                  value={onboardingData.testType}
                  onChange={(e) => updateData("testType", e.target.value)}
                >
                  <option value="">Select test</option>
                  <option value="Academic">Academic</option>
                  <option value="General Training">General Training</option>
                  <option value="UKVI">UKVI</option>
                </select>
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="ob-target-band" className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-500" /> Target Band
                </label>
                <select
                  id="ob-target-band"
                  className="w-full h-12 sm:h-14 px-4 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium bg-card appearance-none text-sm sm:text-base"
                  value={onboardingData.targetBand}
                  onChange={(e) => updateData("targetBand", e.target.value)}
                >
                  <option value="">Band</option>
                  {["5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="ob-exam-date" className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-blue-500" /> Exam Date
                </label>
                <Input
                  id="ob-exam-date"
                  type="date"
                  className="h-12 sm:h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium text-sm sm:text-base"
                  value={onboardingData.examDate}
                  onChange={(e) => updateData("examDate", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:space-y-2 onboarding-item">
              <label className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-500" /> Learning Type
              </label>
              <select
                className="w-full h-12 sm:h-14 px-4 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium bg-card appearance-none text-sm sm:text-base"
                value={onboardingData.learningType}
                onChange={(e) => updateData("learningType", e.target.value)}
              >
                <option value="">Select learning type</option>
                <option value="Self-study">Self-study</option>
                <option value="Tutor">With Private Tutor</option>
                <option value="Coaching">Coaching Center</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:space-y-2 onboarding-item">
              <label className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-500" /> Current Education
              </label>
              <Input
                placeholder="e.g. Undergraduate (CS)"
                className="h-12 sm:h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium text-sm sm:text-base"
                value={onboardingData.currentEducation}
                onChange={(e) => updateData("currentEducation", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 onboarding-item">
              <div className="space-y-1.5 sm:space-y-2">
                <label className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-blue-500" /> Target Country
                </label>
                <Input
                  placeholder="e.g. Canada"
                  className="h-12 sm:h-14 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium text-sm sm:text-base"
                  value={onboardingData.targetCountry}
                  onChange={(e) => updateData("targetCountry", e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <label className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-500" /> Study Duration
                </label>
                <select
                  className="w-full h-12 sm:h-14 px-4 rounded-2xl border-2 border-border focus:border-blue-500 focus:ring-0 transition-all font-medium bg-card appearance-none text-sm sm:text-base"
                  value={onboardingData.targetLearningLength}
                  onChange={(e) => updateData("targetLearningLength", e.target.value)}
                >
                  <option value="">Duration</option>
                  <option value="1 month">1 Month</option>
                  <option value="3 months">3 Months</option>
                  <option value="6 months">6 Months</option>
                  <option value="1 year">1 Year+</option>
                </select>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-1.5 sm:space-y-2 onboarding-item">
              <label className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-purple-500" /> Institute Name
              </label>
              <Input
                placeholder="e.g. Cambridge Academy"
                className="h-12 sm:h-14 rounded-2xl border-2 border-border focus:border-purple-500 focus:ring-0 transition-all font-medium text-sm sm:text-base"
                value={onboardingData.instituteName}
                onChange={(e) => updateData("instituteName", e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:space-y-2 onboarding-item mt-3 sm:mt-4">
              <label className="text-xs sm:text-sm font-bold text-foreground ml-1 flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-500" /> Estimated Students
              </label>
              <select
                className="w-full h-12 sm:h-14 px-4 rounded-2xl border-2 border-border focus:border-purple-500 focus:ring-0 transition-all font-medium bg-card appearance-none text-sm sm:text-base"
                value={onboardingData.estimatedStudents}
                onChange={(e) => updateData("estimatedStudents", e.target.value)}
              >
                <option value="">Select range</option>
                <option value="1-50">1-50 Students</option>
                <option value="51-200">51-200 Students</option>
                <option value="201-500">201-500 Students</option>
                <option value="500+">500+ Students</option>
              </select>
            </div>
          </>
        )}

        <Button
          onClick={onSubmit}
          className={cn(
            "w-full h-12 sm:h-14 rounded-2xl text-white font-bold text-base sm:text-lg mt-4 sm:mt-6 shadow-xl transition-all onboarding-item",
            role === "Individual"
              ? "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20"
              : "bg-purple-600 hover:bg-purple-700 shadow-purple-500/20"
          )}
          disabled={isLoading || (role === "Individual" ? (!onboardingData.testType || !onboardingData.targetBand || !onboardingData.learningType || !onboardingData.targetCountry) : !onboardingData.instituteName)}
        >
          {isLoading ? "Saving..." : "Start Exploring"}
        </Button>
      </div>
    </div>
  );
};
