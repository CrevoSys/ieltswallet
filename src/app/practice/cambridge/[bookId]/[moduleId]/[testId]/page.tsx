"use client";

import React, { useState, useMemo } from "react";
import { use } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { motion, AnimatePresence } from "motion/react";
import {
  Headphones,
  BookText,
  PenTool,
  Mic2,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { getTestData } from "@/app/practice/cambridge/data";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";


const moduleIcons: Record<string, React.ElementType> = {
  listening: Headphones,
  reading: BookText,
  writing: PenTool,
  speaking: Mic2,
};

const moduleColors: Record<
  string,
  { bg: string; iconBg: string; accent: string }
> = {
  listening: {
    bg: "bg-[#F1F6FC] dark:bg-blue-950/30",
    iconBg: "bg-[#9DBFE8] dark:bg-blue-400",
    accent: "#3572C6",
  },
  reading: {
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    accent: "#10B981",
  },
  writing: {
    bg: "bg-[#F1F6FC] dark:bg-purple-950/30",
    iconBg: "bg-[#9DBFE8] dark:bg-purple-400",
    accent: "#3572C6",
  },
  speaking: {
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    accent: "#F59E0B",
  },
};

const moduleNames: Record<string, string> = {
  listening: "Listening",
  reading: "Reading",
  writing: "Writing",
  speaking: "Speaking",
};

export default function TestPage({
  params,
}: {
  params: Promise<{ bookId: string; moduleId: string; testId: string }>;
}) {
  const { bookId, moduleId, testId } = use(params);
  const bookNumber = bookId.replace("book", "");
  const testNumber = testId.replace("test", "");
  const ModuleIcon = moduleIcons[moduleId] || Headphones;
  const colors = moduleColors[moduleId] || moduleColors.listening;
  const moduleName = moduleNames[moduleId] || "Module";

  const parts = useMemo(
    () => getTestData(bookId, moduleId, testId),
    [bookId, moduleId, testId]
  );

  const [currentPartIndex, setCurrentPartIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const currentPart = parts[currentPartIndex];
  const totalParts = parts.length;
  const totalQuestions = parts.reduce(
    (acc, part) => acc + part.questions.length,
    0
  );
  const answeredCount = Object.keys(answers).length;

  const handleAnswerChange = (qId: number, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const goToNextPart = () => {
    if (currentPartIndex < totalParts - 1) {
      setCurrentPartIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToPrevPart = () => {
    if (currentPartIndex > 0) {
      setCurrentPartIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bandResult, setBandResult] = useState<{ graded: boolean; bandScore: number; score: number } | null>(null);
  const [startedAt] = useState(() => Date.now());

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/practice/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId,
          moduleId,
          testId,
          answers,
          timeSpentSeconds: Math.round((Date.now() - startedAt) / 1000),
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setBandResult({ graded: data.graded, bandScore: data.bandScore, score: data.score });
      }
    } catch (err) {
      console.error("Submission failed", err);
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isLastPart = currentPartIndex === totalParts - 1;

  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 text-primary" />
      <FlowerShape className="absolute bottom-0 left-0 w-[45rem] h-[45rem] opacity-[0.05] -ml-40 -mb-40 text-primary" />

      <main className="pt-16 pb-20 px-4 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Back button */}
            <Link
              href={`/practice/cambridge/${bookId}/${moduleId}`}
              className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group inline-flex"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Tests
            </Link>

            {/* Header with info */}
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-10">
              <div
                className={cn(
                  "w-20 h-20 rounded-[32px] flex items-center justify-center shadow-lg",
                  colors.iconBg
                )}
                style={{
                  boxShadow: `0 20px 40px -12px ${colors.accent}30`,
                }}
              >
                <ModuleIcon className="w-10 h-10 text-white stroke-[2.5px]" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-primary/10 text-foreground">
                    Cambridge {bookNumber}
                  </Badge>
                  <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-primary/10 text-primary">
                    Test {testNumber}
                  </Badge>
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter leading-none">
                  {moduleName}{" "}
                  <span className="text-gradient-primary">
                    Test {testNumber}
                  </span>
                </h2>
              </div>
            </div>

            {submitted ? (
              /* ============ SUBMITTED STATE ============ */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center py-20"
              >
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 mx-auto mb-8 flex items-center justify-center shadow-2xl shadow-emerald-500/30">
                  <CheckCircle className="w-14 h-14 text-white" />
                </div>
                <h2 className="text-4xl font-black text-foreground mb-4">
                  Test Submitted!
                </h2>
                {bandResult && !bandResult.graded && (
                  <p className="text-muted-foreground text-sm mb-6">
                    Answers saved. This test has no answer key yet, so it was not scored.
                  </p>
                )}
                {bandResult?.graded && (
                  <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary font-black text-2xl mb-6">
                    <Sparkles className="w-6 h-6 text-primary" />
                    <span>Estimated Band Score: {bandResult.bandScore} ({bandResult.score}/{totalQuestions} correct)</span>
                  </div>
                )}
                <p className="text-muted-foreground text-lg font-medium mb-2">
                  You answered{" "}
                  <span className="text-primary font-black">
                    {answeredCount}
                  </span>{" "}
                  out of{" "}
                  <span className="text-primary font-black">
                    {totalQuestions}
                  </span>{" "}
                  questions.
                </p>
                <p className="text-muted-foreground text-sm mb-10">
                  Review your answers and compare with the answer key.
                </p>
                <div className="flex justify-center gap-4 flex-wrap">
                  <Link
                    href={`/practice/cambridge/${bookId}/${moduleId}`}
                  >
                    <Button className="h-14 px-8 rounded-2xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20">
                      Back to Tests
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    className="h-14 px-8 rounded-2xl border-2 border-primary/10 text-primary font-black text-xs uppercase tracking-widest"
                    onClick={() => {
                      setSubmitted(false);
                      setCurrentPartIndex(0);
                      setAnswers({});
                    }}
                  >
                    Try Again
                  </Button>
                </div>
              </motion.div>
            ) : (
              /* ============ MAIN TEST UI ============ */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left: Questions Area */}
                <div className="lg:col-span-8 space-y-8">
                  {/* Part Navigation Tabs */}
                  <div className="flex gap-3 flex-wrap">
                    {parts.map((part, idx) => (
                      <button
                        key={part.partNumber}
                        onClick={() => {
                          setCurrentPartIndex(idx);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={cn(
                          "px-5 py-3 rounded-2xl font-black text-sm transition-all duration-300",
                          currentPartIndex === idx
                            ? "bg-gradient-primary text-white shadow-lg shadow-primary/20"
                            : "bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/20"
                        )}
                      >
                        Part {part.partNumber}
                      </button>
                    ))}
                  </div>

                  {/* Active Part */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPartIndex}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="p-8 md:p-10 rounded-[48px] bg-card border border-border shadow-sm relative overflow-hidden">
                        <div
                          className="absolute top-0 right-0 p-10 opacity-[0.05]"
                          style={{ color: colors.accent }}
                        >
                          <FlowerShape className="absolute top-0 right-0 w-36 h-36 opacity-10 -mr-8 -mt-8" />
                        </div>

                        {/* Part Header */}
                        <div className="relative z-10 mb-8 pb-6 border-b border-border">
                          <div className="flex items-center justify-between flex-wrap gap-4">
                            <h3 className="text-2xl font-black text-foreground">
                              {currentPart.title}
                            </h3>
                            <Badge className="px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border-none bg-primary/10 text-primary">
                              {currentPart.questions.length} Questions
                            </Badge>
                          </div>
                          <p className="text-sm font-bold text-primary bg-primary/10 inline-block px-4 py-2 rounded-full italic mt-4">
                            {currentPart.instructions}
                          </p>
                        </div>

                        {/* Questions */}
                        <div className="space-y-6 relative z-10">
                          {currentPart.questions.map((q) => (
                            <div
                              key={q.id}
                              className="grid grid-cols-1 md:grid-cols-12 items-center gap-4 md:gap-6 group/q"
                            >
                              <div className="md:col-span-1">
                                <div
                                  className={cn(
                                    "w-10 h-10 rounded-2xl border flex items-center justify-center font-black text-sm transition-all",
                                    answers[q.id]
                                      ? "bg-primary/10 border-primary/20 text-primary"
                                      : "bg-muted border-border text-muted-foreground group-hover/q:border-primary/20 group-hover/q:text-primary"
                                  )}
                                >
                                  {answers[q.id] ? (
                                    <CheckCircle className="w-4 h-4" />
                                  ) : (
                                    q.id
                                  )}
                                </div>
                              </div>
                              <div className="md:col-span-5">
                                <label className="text-foreground font-bold text-sm tracking-tight">
                                  {q.label}
                                </label>
                                {q.options && (
                                  <div className="mt-2 space-y-1">
                                    {q.options.map((opt, oi) => (
                                      <p
                                        key={oi}
                                        className="text-xs text-muted-foreground font-medium"
                                      >
                                        {opt}
                                      </p>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="md:col-span-6">
                                <input
                                  type="text"
                                  className="w-full bg-muted border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-background focus:border-primary outline-none transition-all font-bold text-foreground shadow-inner placeholder:text-muted-foreground/50"
                                  placeholder={q.placeholder}
                                  onChange={(e) =>
                                    handleAnswerChange(q.id, e.target.value)
                                  }
                                  value={answers[q.id] || ""}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Navigation buttons */}
                        <div className="relative z-10 mt-10 pt-6 border-t border-border flex items-center justify-between">
                          <Button
                            onClick={goToPrevPart}
                            disabled={currentPartIndex === 0}
                            variant="outline"
                            className="h-14 px-6 rounded-2xl border-2 border-border text-foreground font-black text-[10px] uppercase tracking-widest disabled:opacity-30 gap-2"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            Previous Part
                          </Button>

                          {isLastPart ? (
                            <Button
                              onClick={handleSubmit}
                              disabled={isSubmitting}
                              className="h-14 px-8 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 gap-2 disabled:opacity-60"
                            >
                              <CheckCircle className="w-4 h-4" />
                              {isSubmitting ? "Submitting..." : "Submit Answers"}
                            </Button>
                          ) : (
                            <Button
                              onClick={goToNextPart}
                              className="h-14 px-8 rounded-2xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 gap-2"
                            >
                              Next Part
                              <ArrowRight className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Right: Progress Sidebar */}
                <div className="lg:col-span-4 space-y-8">
                  {/* Progress Card */}
                  <Card className="p-8 rounded-[40px] bg-card shadow-2xl sticky top-28 overflow-hidden border border-border">
                    <div className="absolute top-0 right-0 p-8 text-foreground opacity-[0.05]">
                      <CheckCircle size={100} />
                    </div>

                    <h3 className="text-xl font-black text-foreground mb-6 tracking-tight flex items-center gap-3 relative z-10">
                      <Sparkles className="w-5 h-5 text-primary" />
                      Exam Progress
                    </h3>

                    <div className="space-y-6 relative z-10">
                      {/* Overall progress */}
                      <div>
                        <div className="flex justify-between items-end mb-2">
                          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                            Completion
                          </span>
                          <span className="text-2xl font-black text-foreground">
                            {answeredCount} / {totalQuestions}
                          </span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-primary rounded-full"
                            initial={{ width: 0 }}
                            animate={{
                              width: `${(answeredCount / totalQuestions) * 100}%`,
                            }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      </div>

                      {/* Part progress */}
                      <div className="space-y-3">
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                          Parts Progress
                        </span>
                        {parts.map((part, idx) => {
                          const partAnswered = part.questions.filter(
                            (q) => answers[q.id]
                          ).length;
                          const partTotal = part.questions.length;
                          return (
                            <button
                              key={part.partNumber}
                              onClick={() => {
                                setCurrentPartIndex(idx);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className={cn(
                                "w-full flex items-center justify-between p-3 rounded-2xl transition-all",
                                currentPartIndex === idx
                                  ? "bg-primary/10 border border-primary/20"
                                  : "bg-muted/50 border border-transparent hover:border-border"
                              )}
                            >
                              <span className="text-xs font-black text-foreground">
                                Part {part.partNumber}
                              </span>
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-primary rounded-full transition-all"
                                    style={{
                                      width: `${(partAnswered / partTotal) * 100}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-[10px] font-black text-muted-foreground tabular-nums">
                                  {partAnswered}/{partTotal}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Current Part Info */}
                      <div className="pt-4 border-t border-border">
                        <div className="flex items-center gap-2 mb-2">
                          <ChevronRight className="w-4 h-4 text-primary" />
                          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                            Current
                          </span>
                        </div>
                        <p className="text-sm font-bold text-foreground">
                          {currentPart.title}
                        </p>
                      </div>

                      {/* Submit button on sidebar */}
                      <div className="pt-4 border-t border-border space-y-3">
                        <Button
                          onClick={handleSubmit}
                          className="w-full h-14 rounded-2xl bg-gradient-primary hover:opacity-90 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20"
                        >
                          Submit Answers
                        </Button>
                        <p className="text-[10px] text-muted-foreground font-medium text-center italic">
                          You can review your answers before final submission.
                        </p>
                      </div>
                    </div>
                  </Card>

                  {/* Test Info Card */}
                  <Card
                    className={cn(
                      "p-8 rounded-[40px] border-2 shadow-none",
                      colors.bg,
                      "border-primary/10"
                    )}
                  >
                    <h4 className="text-sm font-black text-foreground mb-4 uppercase tracking-widest">
                      Test Information
                    </h4>
                    <ul className="space-y-4">
                      {[
                        {
                          label: "Book",
                          val: `Cambridge ${bookNumber}`,
                          color: "text-foreground",
                        },
                        {
                          label: "Module",
                          val: moduleName,
                          color: "text-primary",
                        },
                        {
                          label: "Test",
                          val: `Test ${testNumber}`,
                          color: "text-foreground",
                        },
                        {
                          label: "Status",
                          val: "In Progress",
                          color: "text-emerald-600 dark:text-emerald-400",
                        },
                      ].map((item) => (
                        <li
                          key={item.label}
                          className="flex justify-between border-b border-primary/10 pb-3"
                        >
                          <span className="text-[10px] font-black text-muted-foreground uppercase">
                            {item.label}
                          </span>
                          <span
                            className={cn(
                              "text-xs font-black",
                              item.color
                            )}
                          >
                            {item.val}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
