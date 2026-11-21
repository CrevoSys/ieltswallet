"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, UserRound, School, ChevronLeft, ChevronRight, Loader2, Building2, Sparkles } from "lucide-react";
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

const TESTS = ["Academic", "General Training", "UKVI"];
const BANDS = ["5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];
const COUNTRIES = ["UK", "Canada", "Australia", "USA", "New Zealand", "Ireland"];
const DURATIONS = [
  { value: "1 month", label: "1 month" },
  { value: "3 months", label: "3 months" },
  { value: "6 months", label: "6 months" },
  { value: "1 year", label: "1 year+" },
];
const PREP = [
  { value: "Self-study", label: "Self-study", hint: "On my own", icon: BookOpen },
  { value: "Tutor", label: "Private tutor", hint: "1-to-1 lessons", icon: UserRound },
  { value: "Coaching", label: "Coaching centre", hint: "Classes", icon: School },
];
const STUDENT_RANGES = ["1-50", "51-200", "201-500", "500+"];

/** Pill-shaped single-choice option. */
const Chip = ({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      "h-10 px-4 rounded-full border text-sm font-semibold transition-all active:scale-95",
      active
        ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/25"
        : "bg-muted/40 border-border text-foreground hover:border-blue-400 hover:bg-blue-500/5",
      className
    )}
  >
    {children}
  </button>
);

const Field = ({ label, optional, children }: { label: string; optional?: boolean; children: React.ReactNode }) => (
  <div className="space-y-2.5">
    <p className="text-sm font-bold text-foreground">
      {label}
      {optional && <span className="ml-1.5 font-medium text-muted-foreground">(optional)</span>}
    </p>
    {children}
  </div>
);

const slide = {
  initial: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  animate: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40 }),
};

export const OnboardingForm = ({
  role,
  onboardingData,
  setOnboardingData,
  onBack,
  onSubmit,
  isLoading,
  error,
}: OnboardingFormProps) => {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [otherCountry, setOtherCountry] = useState(
    !!onboardingData.targetCountry && !COUNTRIES.includes(onboardingData.targetCountry)
  );
  const data = onboardingData;
  const set = (field: keyof OnboardingData, value: string) => setOnboardingData({ ...data, [field]: value });

  const isInstitute = role === "Institute";
  const steps = isInstitute ? 1 : 2;
  const stepValid = isInstitute
    ? !!data.instituteName.trim()
    : step === 0
      ? !!data.testType && !!data.targetBand
      : !!data.learningType && !!data.targetCountry.trim();

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
  };
  const next = () => (step < steps - 1 ? go(step + 1) : onSubmit());

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="mb-6">
        {step > 0 ? (
          <button onClick={() => go(step - 1)} className="mb-4 inline-flex items-center text-sm font-bold text-blue-600 hover:underline">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        ) : (
          onBack && (
            <button onClick={onBack} className="mb-4 inline-flex items-center text-sm font-bold text-blue-600 hover:underline">
              <ChevronLeft className="w-4 h-4" /> Back to role
            </button>
          )
        )}
        <div className="flex items-center gap-2 mb-2 text-blue-600">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-bold">
            {steps > 1 ? `Step ${step + 1} of ${steps}` : "Almost done"}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight mb-1.5">
          {isInstitute ? "Tell us about your institute" : step === 0 ? "What's your IELTS goal?" : "How are you preparing?"}
        </h2>
        <p className="text-sm text-muted-foreground font-medium">
          {isInstitute
            ? "We'll set up your workspace around your students."
            : step === 0
              ? "We'll build your study plan around your target score."
              : "This helps us pick the right practice for you."}
        </p>
        {steps > 1 && (
          <div className="mt-5 flex gap-1.5" aria-hidden>
            {Array.from({ length: steps }, (_, i) => (
              <div key={i} className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full bg-blue-600 rounded-full"
                  initial={false}
                  animate={{ width: i <= step ? "100%" : "0%" }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-5 p-3 bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl font-semibold text-sm border border-red-500/20">
          {error}
        </div>
      )}

      {/* Steps */}
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        <motion.div
          key={`${role}-${step}`}
          custom={dir}
          variants={slide}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="space-y-6"
        >
          {isInstitute ? (
            <>
              <Field label="Institute name">
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                  <Input
                    placeholder="e.g. Cambridge Academy"
                    className="pl-11 h-12 rounded-xl border border-border bg-muted/30 focus-visible:border-blue-500 font-medium"
                    value={data.instituteName}
                    onChange={(e) => set("instituteName", e.target.value)}
                  />
                </div>
              </Field>
              <Field label="How many students?" optional>
                <div className="flex flex-wrap gap-2">
                  {STUDENT_RANGES.map((r) => (
                    <Chip key={r} active={data.estimatedStudents === r} onClick={() => set("estimatedStudents", r)}>
                      {r}
                    </Chip>
                  ))}
                </div>
              </Field>
            </>
          ) : step === 0 ? (
            <>
              <Field label="Which IELTS test?">
                <div className="grid grid-cols-3 gap-2">
                  {TESTS.map((t) => (
                    <Chip key={t} active={data.testType === t} onClick={() => set("testType", t)} className="px-2 rounded-xl h-11">
                      {t}
                    </Chip>
                  ))}
                </div>
              </Field>
              <Field label="Target band score">
                <div className="grid grid-cols-4 gap-2">
                  {BANDS.map((b) => (
                    <Chip key={b} active={data.targetBand === b} onClick={() => set("targetBand", b)} className="px-0 rounded-xl h-11 text-base">
                      {b}
                    </Chip>
                  ))}
                </div>
              </Field>
              <Field label="When is your exam?" optional>
                <div className="flex gap-2">
                  <Input
                    type="date"
                    aria-label="Exam date"
                    min={new Date().toISOString().slice(0, 10)}
                    className="h-11 flex-1 rounded-xl border border-border bg-muted/30 focus-visible:border-blue-500 font-medium"
                    value={data.examDate}
                    onChange={(e) => set("examDate", e.target.value)}
                  />
                  <Chip active={!data.examDate} onClick={() => set("examDate", "")} className="rounded-xl h-11 shrink-0">
                    Not booked yet
                  </Chip>
                </div>
              </Field>
            </>
          ) : (
            <>
              <Field label="How are you preparing?">
                <div className="grid grid-cols-3 gap-2">
                  {PREP.map(({ value, label, hint, icon: Icon }) => {
                    const active = data.learningType === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => set("learningType", value)}
                        className={cn(
                          "p-3 rounded-2xl border-2 text-left transition-all active:scale-[0.97]",
                          active ? "border-blue-600 bg-blue-500/10" : "border-border bg-muted/30 hover:border-blue-400"
                        )}
                      >
                        <div
                          className={cn(
                            "w-9 h-9 rounded-xl flex items-center justify-center mb-2 transition-colors",
                            active ? "bg-blue-600 text-white" : "bg-background text-muted-foreground"
                          )}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <p className="text-sm font-bold text-foreground leading-tight">{label}</p>
                        <p className="text-xs text-muted-foreground">{hint}</p>
                      </button>
                    );
                  })}
                </div>
              </Field>
              <Field label="Where do you want to go?">
                <div className="flex flex-wrap gap-2">
                  {COUNTRIES.map((c) => (
                    <Chip
                      key={c}
                      active={!otherCountry && data.targetCountry === c}
                      onClick={() => {
                        setOtherCountry(false);
                        set("targetCountry", c);
                      }}
                    >
                      {c}
                    </Chip>
                  ))}
                  <Chip
                    active={otherCountry}
                    onClick={() => {
                      setOtherCountry(true);
                      set("targetCountry", "");
                    }}
                  >
                    Other
                  </Chip>
                </div>
                {otherCountry && (
                  <Input
                    autoFocus
                    aria-label="Country"
                    placeholder="Type a country"
                    className="h-11 rounded-xl border border-border bg-muted/30 focus-visible:border-blue-500 font-medium"
                    value={data.targetCountry}
                    onChange={(e) => set("targetCountry", e.target.value)}
                  />
                )}
              </Field>
              <Field label="How long can you study?" optional>
                <div className="flex flex-wrap gap-2">
                  {DURATIONS.map((d) => (
                    <Chip key={d.value} active={data.targetLearningLength === d.value} onClick={() => set("targetLearningLength", d.value)}>
                      {d.label}
                    </Chip>
                  ))}
                </div>
              </Field>
              <Field label="Current education" optional>
                <Input
                  placeholder="e.g. Undergraduate (CS)"
                  className="h-11 rounded-xl border border-border bg-muted/30 focus-visible:border-blue-500 font-medium"
                  value={data.currentEducation}
                  onChange={(e) => set("currentEducation", e.target.value)}
                />
              </Field>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <Button
        onClick={next}
        disabled={!stepValid || isLoading}
        className="w-full h-12 mt-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/25 group"
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : step < steps - 1 ? (
          <>
            Continue <ChevronRight className="ml-1 w-5 h-5 transition-transform group-hover:translate-x-1" />
          </>
        ) : (
          "Start my journey"
        )}
      </Button>
    </div>
  );
};
