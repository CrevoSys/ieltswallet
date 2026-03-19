"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Zap, 
  Target, 
  Clock, 
  Type,
  Sparkles,
  Trophy,
  MousePointer2
} from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";
import { SemiCircle, FlowerShape } from "./ui/DecorativeShapes";

interface TypingOnboardingProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLevel: (level: string) => void;
  onSelectWordCount: (count: number) => void;
  onSelectTime: (time: number) => void;
}

const steps = [
  {
    id: 1,
    title: "Finger Position Guide",
    description: "Master the home row for maximum efficiency.",
  },
  {
    id: 2,
    title: "How it Works",
    description: "Understand the metrics and interface.",
  },
  {
    id: 3,
    title: "Beginner Tips",
    description: "Simple rules for faster progress.",
  },
  {
    id: 4,
    title: "Choose Your Level",
    description: "Set your starting preferences.",
  },
  {
    id: 5,
    title: "Ready to Start?",
    description: "Consistency is the key to faster typing.",
  },
];

const KeyboardLayout = () => {
  const rows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";"],
    ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"],
  ];

  const fingerColors: Record<string, string> = {
    "A": "bg-pink-500", "Z": "bg-pink-500", "Q": "bg-pink-500", // Left Pinky
    "S": "bg-orange-500", "X": "bg-orange-500", "W": "bg-orange-500", // Left Ring
    "D": "bg-yellow-500", "C": "bg-yellow-500", "E": "bg-yellow-500", // Left Middle
    "F": "bg-green-500", "V": "bg-green-500", "R": "bg-green-500", "T": "bg-green-500", "G": "bg-green-500", "B": "bg-green-500", // Left Index
    "J": "bg-blue-500", "N": "bg-blue-500", "U": "bg-blue-500", "Y": "bg-blue-500", "H": "bg-blue-500", "M": "bg-blue-500", // Right Index
    "K": "bg-indigo-500", ",": "bg-indigo-500", "I": "bg-indigo-500", // Right Middle
    "L": "bg-purple-500", ".": "bg-purple-500", "O": "bg-purple-500", // Right Ring
    ";": "bg-rose-500", "/": "bg-rose-500", "P": "bg-rose-500", // Right Pinky
  };

  const homeRow = ["A", "S", "D", "F", "J", "K", "L", ";"];

  return (
    <div className="w-full max-w-2xl mx-auto p-4 bg-muted/30 rounded-3xl border border-border/50 backdrop-blur-sm">
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={i} className={cn("flex justify-center gap-1.5", i === 1 && "ml-4", i === 2 && "ml-8")}>
            {row.map((key) => {
              const isHomeRow = homeRow.includes(key);
              const color = fingerColors[key] || "bg-card";
              return (
                <motion.div
                  key={key}
                  whileHover={{ y: -2 }}
                  className={cn(
                    "w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center text-xs md:text-sm font-bold border border-border/50 shadow-sm transition-all relative overflow-hidden",
                    isHomeRow ? "ring-2 ring-primary/40 scale-105" : "bg-card/80",
                  )}
                >
                  <div className={cn("absolute inset-x-0 bottom-0 h-1 opacity-40", color)} />
                  {key}
                  {isHomeRow && (
                    <div className="absolute top-1 right-1 w-1 h-1 bg-primary rounded-full animate-pulse" />
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center gap-1.5 mt-2 ml-12">
            <div className="w-48 h-10 md:h-12 rounded-lg bg-card/80 border border-border/50 shadow-sm flex items-center justify-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                Space
            </div>
        </div>
      </div>
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 px-4">
        <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-pink-500" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Pinky</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Ring</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Middle</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Index</span>
        </div>
      </div>
    </div>
  );
};

export default function TypingOnboarding({ isOpen, onClose, onSelectLevel, onSelectWordCount, onSelectTime }: TypingOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
    } else {
        onClose();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95
    })
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-20 bg-black/60 backdrop-blur-2xl"
      >
        <Card className="w-full max-w-5xl rounded-[48px] p-8 md:p-14 shadow-3xl border-none bg-card relative overflow-hidden h-fit max-h-[85vh] flex flex-col">
          {/* Decorative Shapes */}
          <FlowerShape className="absolute top-0 right-0 w-80 h-80 opacity-5 text-primary -mr-20 -mt-20 pointer-events-none" />
          <SemiCircle className="absolute bottom-0 left-0 w-64 h-64 opacity-5 text-blue-500 -ml-20 -mb-20 pointer-events-none" />

          {/* Header */}
          <div className="relative z-10 flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-black text-foreground tracking-tight">{steps[currentStep].title}</h3>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Step {currentStep + 1} of {steps.length}</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center transition-colors border border-border/50"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* Content */}
          <div className="relative z-10 flex-1 flex flex-col overflow-y-auto pr-2 custom-scrollbar" data-lenis-prevent>
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={currentStep}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "spring", stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 }
                }}
                className="flex-1 flex flex-col"
              >
                <p className="text-muted-foreground font-medium mb-8">
                  {steps[currentStep].description}
                </p>

                {currentStep === 0 && (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <KeyboardLayout />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-muted/20 rounded-2xl border border-border/50">
                        <p className="text-xs font-bold text-primary uppercase mb-2">Rule #1</p>
                        <p className="text-sm font-medium text-foreground">Keep your fingers on the home row keys at all times.</p>
                      </div>
                      <div className="p-4 bg-muted/20 rounded-2xl border border-border/50">
                        <p className="text-xs font-bold text-primary uppercase mb-2">Rule #2</p>
                        <p className="text-sm font-medium text-foreground">Use the correct finger for each key as color-coded.</p>
                      </div>
                      <div className="p-4 bg-muted/20 rounded-2xl border border-border/50">
                        <p className="text-xs font-bold text-primary uppercase mb-2">Rule #3</p>
                        <p className="text-sm font-medium text-foreground">Try not to look at the keyboard while typing.</p>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="space-y-6 flex-1 flex flex-col justify-center animate-in fade-in zoom-in-95 duration-500">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="flex items-start gap-4 p-6 bg-blue-500/5 rounded-[32px] border border-blue-500/10 transition-all hover:bg-blue-500/10">
                        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20">
                          <Zap className="w-7 h-7 text-blue-500" />
                        </div>
                        <div>
                          <p className="font-black text-foreground mb-1">WPM</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">Words Per Minute measures your typing speed.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-6 bg-emerald-500/5 rounded-[32px] border border-emerald-500/10 transition-all hover:bg-emerald-500/10">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                          <Target className="w-7 h-7 text-emerald-500" />
                        </div>
                        <div>
                          <p className="font-black text-foreground mb-1">Accuracy</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">Percentage of correct characters typed.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-6 bg-amber-500/5 rounded-[32px] border border-amber-500/10 transition-all hover:bg-amber-500/10">
                        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/20">
                          <Clock className="w-7 h-7 text-amber-500" />
                        </div>
                        <div>
                          <p className="font-black text-foreground mb-1">Time</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">The total time spent on the practice session.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-6 bg-purple-500/5 rounded-[32px] border border-purple-500/10 transition-all hover:bg-purple-500/10">
                        <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center shrink-0 border border-purple-500/20">
                          <Type className="w-7 h-7 text-purple-500" />
                        </div>
                        <div>
                          <p className="font-black text-foreground mb-1">Word Count</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">Number of words in the current passage.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-center animate-in fade-in slide-in-from-right-4 duration-500">
                    {[
                      { icon: Target, title: "Precision First", text: "Focus on accuracy before speed. Speed is a byproduct of precision." },
                      { icon: Zap, title: "Steady Rhythm", text: "Maintain a consistent typing tempo rather than bursts of speed." },
                      { icon: MousePointer2, title: "Eyes on Screen", text: "Don't look at the keyboard. Train your muscle memory." },
                      { icon: Clock, title: "Daily Practice", text: "Even 10 minutes a day can significantly improve your flow." }
                    ].map((tip, idx) => (
                      <div key={idx} className="flex items-center gap-5 p-4 rounded-3xl bg-muted/20 border border-border/50 hover:border-primary/30 transition-all group">
                        <div className="w-12 h-12 rounded-2xl bg-card flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                          <tip.icon className="w-6 h-6 text-primary/70" />
                        </div>
                        <div>
                          <p className="font-bold text-foreground">{tip.title}</p>
                          <p className="text-sm text-muted-foreground">{tip.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-8 flex-1 flex flex-col justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <section>
                      <h4 className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4">Difficulty Level</h4>
                      <div className="grid grid-cols-3 gap-4">
                        {["Beginner", "Intermediate", "Expert"].map((level) => (
                          <button
                            key={level}
                            onClick={() => onSelectLevel(level)}
                            className="p-4 rounded-3xl border-2 border-border bg-card hover:border-primary/50 hover:bg-primary/5 transition-all text-center group"
                          >
                            <span className="font-black text-foreground block mb-1 group-hover:text-primary transition-colors">{level}</span>
                            <span className="text-[10px] text-muted-foreground font-bold uppercase">{level === 'Beginner' ? 'Basic words' : level === 'Expert' ? 'Complex text' : 'Normal flow'}</span>
                          </button>
                        ))}
                      </div>
                    </section>
                    
                    <div className="grid grid-cols-2 gap-8">
                      <section>
                        <h4 className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4">Word Count</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {[25, 50, 75, 100].map((count) => (
                            <button
                              key={count}
                              onClick={() => onSelectWordCount(count)}
                              className="py-2.5 rounded-xl border border-border bg-card hover:border-primary text-sm font-bold text-muted-foreground hover:text-primary transition-all"
                            >
                              {count}
                            </button>
                          ))}
                        </div>
                      </section>
                      <section>
                        <h4 className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4">Time Limit</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {[30, 60, 120, 300].map((time) => (
                            <button
                              key={time}
                              onClick={() => onSelectTime(time)}
                              className="py-2.5 rounded-xl border border-border bg-card hover:border-primary text-sm font-bold text-muted-foreground hover:text-primary transition-all"
                            >
                              {time < 60 ? `${time}s` : `${time/60}m`}
                            </button>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                )}

                {currentStep === 4 && (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in-95 duration-700">
                    <div className="w-24 h-24 rounded-[32px] bg-gradient-primary shadow-2xl shadow-primary/30 flex items-center justify-center rotate-12 transition-transform hover:rotate-0 duration-700">
                      <Trophy className="w-12 h-12 text-white -rotate-12" />
                    </div>
                    <div>
                      <h4 className="text-4xl font-black text-foreground mb-4 tracking-tight">You&#39;re all set!</h4>
                      <p className="text-lg text-muted-foreground font-medium max-w-md mx-auto">
                        &quot;Consistency is the key to faster typing. Start your journey today.&quot;
                      </p>
                    </div>
                    <div className="bg-primary/5 p-6 rounded-[32px] border border-primary/10 max-w-sm">
                        <div className="flex items-center gap-3 text-left">
                            <div className="w-10 h-10 rounded-full bg-white dark:bg-card flex items-center justify-center shrink-0 shadow-sm">
                                <Sparkles className="w-5 h-5 text-primary" />
                            </div>
                            <p className="text-sm font-medium text-muted-foreground">
                                <span className="text-foreground font-black">Pro Tip:</span> Come back daily to build lasting muscle memory.
                            </p>
                        </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Controls */}
          <div className="relative z-10 mt-12 pt-8 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              {steps.map((_, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    currentStep === i ? "w-8 bg-primary shadow-[0_0_10px_rgba(var(--primary),0.3)]" : "w-1.5 bg-muted-foreground/30"
                  )} 
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              {currentStep < steps.length - 1 && (
                <button 
                  onClick={onClose}
                  className="px-6 py-3 rounded-2xl text-sm font-black text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest"
                >
                  Skip
                </button>
              )}
              
              <div className="flex items-center gap-2">
                {currentStep > 0 && (
                  <Button
                    variant="outline"
                    onClick={prevStep}
                    className="h-12 w-12 rounded-2xl border-2 border-border bg-background hover:bg-accent p-0"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                )}
                <Button
                  onClick={nextStep}
                  className="h-12 px-8 rounded-2xl bg-gradient-primary text-white font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all group border-none"
                >
                  {currentStep === steps.length - 1 ? "Start Practice" : "Next Step"}
                  {currentStep < steps.length - 1 && <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
