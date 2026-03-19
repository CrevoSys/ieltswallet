"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import {
  Keyboard,
  RotateCcw,
  Trophy,
  BookOpen,
  Keyboard as KeyboardIcon,
  Sparkles,
  LayoutGrid,
  Clock,
  Type,
  CheckCircle2,
  Menu,
  X,
  Zap,
  Target,
  AlertCircle,
  Timer,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";
import TypingOnboarding from "@/components/TypingOnboarding";

// Enriched passages for better filtering
const passages = [
  {
    id: 1,
    title: "Technology in Classrooms",
    content: "The integration of technology into education has revolutionized the way students learn and teachers instruct. Digital tools provide access to a vast array of resources, enabling personalized learning experiences. However, it also presents challenges such as the digital divide and the need for digital literacy. As we move forward, it is crucial to balance technological advancements with traditional pedagogical values to ensure inclusive and effective education for all students globally. Learning environments are becoming more interactive than ever before.",
    category: "Education",
    difficulty: "Intermediate",
  },
  {
    id: 2,
    title: "Nature Conservation",
    content: "Environmental protection is a global priority that demands immediate collective action. Human activities have stressed natural ecosystems beyond their limits, leading to unprecedented biodiversity loss and climate instability. Transitioning to sustainable energy and protecting endangered habitats are no longer optional but essential for our survival. Every community must participate in reforestation and waste reduction to ensure a habitable planet for future generations. Sustainability is the only path forward for humanity.",
    category: "Environment",
    difficulty: "Expert",
  },
  {
    id: 3,
    title: "The Urban Pulse",
    content: "Modern cities are vibrant hubs of culture and commerce. They offer endless opportunities for career growth and social interaction. However, the rapid pace of urban life can be overwhelming. Finding a balance between the hustle of the city and moments of quiet reflection is key to maintaining mental well-being in a fast-moving world. The architecture of modern metropolises reflects our shared ambitions.",
    category: "General",
    difficulty: "Beginner",
  },
  {
    id: 4,
    title: "Healthy Lifestyle",
    content: "Maintaining a healthy lifestyle involves a balanced diet and regular physical activity. It is not just about physical health but also mental clarity. Consistent habits lead to long-term improvements in quality of life. Eating nutritious food and staying active are fundamental pillars of well-being. Wellness is a lifelong journey of self-care and mindfulness.",
    category: "Health",
    difficulty: "Beginner",
  },
  {
    id: 5,
    title: "Space Exploration",
    content: "The final frontier offers boundless mysteries and potential for human discovery. As we look toward Mars and beyond, we must develop technologies that can sustain life in harsh lunar and Martian environments. This endeavor requires international cooperation on a scale never seen before, pushing the boundaries of what is possible for our species. Our curiosity drives us to reach for the stars.",
    category: "Science",
    difficulty: "Expert",
  },
];

const difficultyLevels = ["Beginner", "Intermediate", "Expert"];
const wordCountFilters = [25, 50, 75, 100];
const timeFilters = [30, 60, 120, 300];

export default function TypingPracticePage() {
  const [selectedDifficulty, setSelectedDifficulty] = useState("Intermediate");
  const [selectedWordCount, setSelectedWordCount] = useState(75);
  const [selectedTime, setSelectedTime] = useState(60);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  useEffect(() => {
    const hasCompletedOnboarding = localStorage.getItem("typing-onboarding-completed");
    if (!hasCompletedOnboarding) {
      setIsOnboardingOpen(true);
    }
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem("typing-onboarding-completed", "true");
    setIsOnboardingOpen(false);
  };

  const filteredPassages = useMemo(() => {
    return passages.filter(p => p.difficulty === selectedDifficulty);
  }, [selectedDifficulty]);

  const [currentPassage, setCurrentPassage] = useState(filteredPassages[0] || passages[0]);
  const [userInput, setUserInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [mistakes, setMistakes] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Derive the actual content to type based on word count filter
  const targetContent = useMemo(() => {
    const words = currentPassage.content.split(" ");
    return words.slice(0, selectedWordCount).join(" ");
  }, [currentPassage, selectedWordCount]);

  const resetPractice = useCallback((passage = currentPassage) => {
    setUserInput("");
    setStartTime(null);
    setEndTime(null);
    setWpm(0);
    setAccuracy(100);
    setMistakes(0);
    setIsFinished(false);
    setIsStarted(false);
    setCountdown(null);
    setCurrentPassage(passage);
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 10);
  }, [currentPassage]);

  const startCountdown = useCallback(() => {
    setCountdown(3);
  }, []);

  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Countdown finished
      const timer = setTimeout(() => {
        setCountdown(null);
        setIsStarted(true);
        setStartTime(Date.now());
        if (inputRef.current) inputRef.current.focus();
      }, 500); // Small pause at 0/Go
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  useEffect(() => {
    if (filteredPassages.length > 0) {
      setCurrentPassage(filteredPassages[0]);
      resetPractice(filteredPassages[0]);
    }
  }, [selectedDifficulty, filteredPassages, resetPractice]);

  const calculateStats = useCallback(() => {
    if (!startTime) return;
    
    const timeElapsed = Date.now() - startTime;
    const timeInMinutes = timeElapsed / 60000;
    
    // Check for time limit
    if (timeElapsed >= selectedTime * 1000) {
      setIsFinished(true);
      setEndTime(startTime + selectedTime * 1000);
      return;
    }

    const wordsTyped = userInput.length / 5;
    const currentWpm = Math.round(wordsTyped / timeInMinutes) || 0;
    
    let currentMistakes = 0;
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] !== targetContent[i]) {
        currentMistakes++;
      }
    }
    
    const currentAccuracy = userInput.length > 0 
      ? Math.round(((userInput.length - currentMistakes) / userInput.length) * 100)
      : 100;

    setWpm(currentWpm);
    setAccuracy(currentAccuracy);
    setMistakes(currentMistakes);
  }, [userInput, startTime, targetContent, selectedTime]);

  useEffect(() => {
    if (isStarted && !isFinished) {
      timerRef.current = setInterval(calculateStats, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isFinished, calculateStats]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (isFinished) return;

    if (!isStarted && value.length > 0) {
      setIsStarted(true);
      setStartTime(Date.now());
    }

    if (value.length <= targetContent.length) {
      setUserInput(value);
      
      let m = 0;
      for (let i = 0; i < value.length; i++) {
        if (value[i] !== targetContent[i]) m++;
      }
      setMistakes(m);

      if (value === targetContent) {
        setIsFinished(true);
        setEndTime(Date.now());
      }
    }
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getElapsedTime = () => {
    if (!startTime) return "0:00";
    const end = endTime || Date.now();
    const elapsed = end - startTime;
    return formatTime(Math.min(elapsed, selectedTime * 1000));
  };

  const progressPercentage = Math.round((userInput.length / targetContent.length) * 100);

  return (
    <div className="min-h-screen bg-background flex flex-col transition-colors duration-300">
      <Navbar />
      
      <div className="flex flex-1 relative overflow-hidden">
        {/* Background Decorations */}
        <SemiCircle className="absolute top-0 right-0 w-[600px] h-[600px] opacity-[0.03] dark:opacity-[0.05] text-primary -mr-80 -mt-80 pointer-events-none" />
        <FlowerShape className="absolute bottom-0 left-0 w-[700px] h-[700px] opacity-[0.03] dark:opacity-[0.05] text-blue-500 -ml-80 -mb-80 pointer-events-none" />

        {/* Sidebar Toggle (Mobile) */}
        <div className="lg:hidden fixed bottom-6 right-6 z-50">
          <Button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-14 h-14 rounded-full shadow-2xl bg-primary text-white"
          >
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Sidebar */}
        <aside className={cn(
          "fixed inset-y-0 left-0 z-40 w-72 bg-card/50 backdrop-blur-xl border-r border-border transform transition-transform duration-300 lg:relative lg:translate-x-0 pt-8",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}>
          <div className="px-6 h-full flex flex-col relative z-10">
            <div className="flex items-center gap-3 mb-10 px-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Keyboard className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground tracking-tight">Practice Dashboard</h2>
            </div>

            <div className="space-y-8 flex-1">
              {/* Difficulty Levels */}
              <section>
                <div className="flex items-center gap-2 mb-4 px-2">
                  <LayoutGrid className="w-4 h-4 text-muted-foreground/60" />
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Difficulty</h3>
                </div>
                <div className="space-y-1">
                  {difficultyLevels.map((level) => (
                    <button
                      key={level}
                      onClick={() => {
                        setSelectedDifficulty(level);
                        if (window.innerWidth < 1024) setIsSidebarOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group relative overflow-hidden",
                        selectedDifficulty === level 
                          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                          : "text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                      )}
                    >
                      <span className="font-semibold relative z-10">{level}</span>
                      {selectedDifficulty === level && <CheckCircle2 className="w-4 h-4 relative z-10" />}
                    </button>
                  ))}
                </div>
              </section>

              {/* Filters */}
              <section className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4 px-2">
                    <Type className="w-4 h-4 text-muted-foreground/60" />
                    <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Word Count</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {wordCountFilters.map((count) => (
                      <button
                        key={count}
                        onClick={() => {
                          setSelectedWordCount(count);
                          resetPractice();
                        }}
                        className={cn(
                          "px-3 py-2 rounded-lg border text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary/20",
                          selectedWordCount === count
                            ? "border-primary bg-primary/10 text-primary shadow-sm"
                            : "border-border text-muted-foreground hover:border-primary/30 hover:bg-accent/40"
                        )}
                      >
                        {count} words
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4 px-2">
                    <Clock className="w-4 h-4 text-muted-foreground/60" />
                    <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Time Limit</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {timeFilters.map((time) => (
                      <button
                        key={time}
                        onClick={() => {
                          setSelectedTime(time);
                          resetPractice();
                        }}
                        className={cn(
                          "px-3 py-2 rounded-lg border text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary/20",
                          selectedTime === time
                            ? "border-primary bg-primary/10 text-primary shadow-sm"
                            : "border-border text-muted-foreground hover:border-primary/30 hover:bg-accent/40"
                        )}
                      >
                        {time < 60 ? `${time}s` : `${time/60}m`}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            <div className="mt-auto pb-8">
              <Card className="p-5 bg-primary/[0.03] dark:bg-primary/[0.05] border-border/50 rounded-[32px] relative overflow-hidden group">
                <FlowerShape className="absolute -right-4 -top-4 w-24 h-24 text-primary/10 group-hover:rotate-45 transition-transform duration-700" />
                <div className="relative z-10 flex items-start gap-3">
                  <div className="p-2 bg-background/50 backdrop-blur-sm rounded-xl shadow-sm border border-border/10">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground mb-1">Weekly Goal</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">Reach 60 WPM with 98% accuracy to unlock Expert badges.</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-12 relative z-10 max-w-6xl mx-auto w-full">
          <div className="space-y-8">
            {/* Minimal Stats Section */}
            <div className="flex flex-wrap items-center justify-between gap-6 bg-card p-3 rounded-[48px] border border-border shadow-xl shadow-primary/5 transition-all hover:shadow-2xl hover:shadow-primary/10 relative overflow-hidden">
              <SemiCircle className="absolute -left-10 -top-10 w-32 h-32 opacity-[0.03] text-primary" />
              <div className="flex items-center gap-4 lg:gap-10 py-1 px-4 relative z-10">
                {/* Speed */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border-2 border-background shadow-sm">
                    <Zap className="w-5 h-5 text-blue-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Speed</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-foreground tabular-nums">{wpm}</span>
                      <span className="text-[10px] font-bold text-muted-foreground">WPM</span>
                    </div>
                  </div>
                </div>

                <div className="w-[1px] h-8 bg-border" />

                {/* Accuracy */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center border-2 border-background shadow-sm">
                    <Target className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Accuracy</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-foreground tabular-nums">{accuracy}</span>
                      <span className="text-[10px] font-bold text-muted-foreground">%</span>
                    </div>
                  </div>
                </div>

                <div className="w-[1px] h-8 bg-border hidden sm:block" />

                {/* Mistakes */}
                <div className="flex items-center gap-3 hidden sm:flex">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center border-2 border-background shadow-sm transition-colors",
                    mistakes > 0 ? "bg-rose-500/10" : "bg-muted"
                  )}>
                    <AlertCircle className={cn("w-5 h-5", mistakes > 0 ? "text-rose-500" : "text-muted-foreground")} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Mistakes</span>
                    <div className="flex items-baseline gap-1">
                      <span className={cn("text-2xl font-black tabular-nums", mistakes > 0 ? "text-rose-500" : "text-foreground")}>{mistakes}</span>
                      <span className="text-[10px] font-bold text-muted-foreground">ERR</span>
                    </div>
                  </div>
                </div>

                <div className="w-[1px] h-8 bg-border hidden md:block" />

                {/* Elapsed */}
                <div className="flex items-center gap-3 hidden md:flex">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center border-2 border-background shadow-sm">
                    <Timer className="w-5 h-5 text-amber-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Elapsed</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-foreground tabular-nums">{getElapsedTime()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pr-2 relative z-10">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setIsOnboardingOpen(true)}
                  className="rounded-full w-12 h-12 border-2 border-border bg-background hover:bg-accent text-muted-foreground hover:text-primary transition-all"
                  title="Show Tutorial"
                >
                  <HelpCircle className="w-6 h-6" />
                </Button>
                <Button
                  onClick={() => resetPractice()}
                  className="rounded-full px-8 h-12 font-bold bg-gradient-primary text-white hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Session
                </Button>
              </div>
            </div>

            {/* Typing Container */}
            <div className="relative group">
              <Card className="p-8 md:p-14 rounded-[48px] border border-border shadow-2xl bg-card overflow-hidden min-h-[450px] transition-all hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] relative">
                {/* Decorative Shapes for card consistency */}
                <FlowerShape className="absolute top-0 right-0 w-64 h-64 opacity-[0.03] text-primary -mr-20 -mt-20 group-hover:rotate-12 transition-transform duration-1000" />
                <SemiCircle className="absolute bottom-0 left-0 w-48 h-48 opacity-[0.03] text-blue-500 -ml-16 -mb-16 group-hover:-rotate-12 transition-transform duration-1000" />

                {/* Passage Header */}
                <div className="flex flex-wrap items-center justify-between mb-10 pb-8 border-b border-border relative z-10">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center border border-border backdrop-blur-sm shadow-sm ring-4 ring-muted/20">
                      <BookOpen className="w-7 h-7 text-primary/70" />
                    </div>
                    <div>
                      <h4 className="font-black text-xl text-foreground tracking-tight">{currentPassage.title}</h4>
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-2">
                        {currentPassage.category} 
                        <span className="w-1 h-1 bg-border rounded-full" />
                        {targetContent.split(" ").length} words
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-none px-5 py-2 rounded-full font-black text-xs uppercase tracking-widest shadow-sm">
                    {currentPassage.difficulty}
                  </Badge>
                </div>

                {/* Countdown Overlay */}
                <AnimatePresence>
                  {countdown !== null && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.5 }}
                      className="absolute inset-0 z-40 bg-card/40 backdrop-blur-sm flex items-center justify-center rounded-[48px]"
                    >
                      <motion.div
                        key={countdown}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="text-center"
                      >
                        <span className="text-9xl font-black text-primary drop-shadow-2xl">
                          {countdown === 0 ? "GO!" : countdown}
                        </span>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Animated Typing Area */}
                <div 
                  className="relative text-2xl md:text-3xl leading-[1.6] font-medium transition-all duration-300 relative z-10 scrollbar-hide"
                  style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "-0.01em" }}
                  onClick={() => inputRef.current?.focus()}
                >
                  {/* The display layer with robust alignment */}
                  <div 
                    ref={scrollContainerRef}
                    className="relative z-0 select-none break-words whitespace-pre-wrap overflow-hidden"
                  >
                    {targetContent.split("").map((char, index) => {
                      let charClass = "text-muted-foreground/30";
                      
                      if (index < userInput.length) {
                        const isCorrect = userInput[index] === char;
                        charClass = isCorrect ? "text-foreground font-bold" : "text-destructive font-black underline decoration-2 underline-offset-4";
                      }
                      
                      const isCurrent = index === userInput.length;
                      
                      return (
                        <span key={index} className={cn("relative transition-all duration-150 inline-block px-[0.5px]", charClass)}>
                          {char}
                          {isCurrent && (
                            <motion.span
                              layoutId="caret"
                              className="absolute left-0 bottom-[-2px] w-full h-[4px] bg-primary rounded-full z-10 shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                              animate={{ opacity: [1, 0, 1] }}
                              transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                            />
                          )}
                        </span>
                      );
                    })}
                  </div>

                  {/* Hidden textarea to capture input without visual jitter */}
                  <textarea
                    ref={inputRef}
                    value={userInput}
                    onChange={handleInputChange}
                    className="absolute inset-0 w-full h-full opacity-0 z-20 cursor-text resize-none outline-none overflow-hidden"
                    autoFocus={!isFinished}
                    spellCheck={false}
                    disabled={isFinished}
                  />
                </div>

                {!isStarted && !isFinished && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-card/60 backdrop-blur-[2px] z-30 flex items-center justify-center p-6 rounded-[48px]"
                  >
                    <div className="text-center">
                      <div className="w-14 h-14 rounded-2xl bg-primary shadow-xl shadow-primary/20 flex items-center justify-center mx-auto mb-4 rotate-3 transition-transform hover:rotate-0 duration-500">
                        <KeyboardIcon className="w-7 h-7 text-primary-foreground" />
                      </div>
                      <h3 className="text-2xl font-black text-foreground mb-2 tracking-tight">Ready to Flow?</h3>
                      <p className="text-muted-foreground/80 font-medium mb-6 text-sm max-w-[240px] mx-auto">Focus on accuracy first, speed will follow.</p>
                      <Button 
                        onClick={startCountdown}
                        className="rounded-xl px-10 h-13 font-black text-base bg-gradient-primary text-white shadow-lg shadow-primary/20 transition-all hover:scale-105 border-none"
                      >
                        Start Typing
                      </Button>
                    </div>
                  </motion.div>
                )}
              </Card>

              {/* Progress Bar Container */}
              <div className="mt-10 px-6">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest block mb-1">Session Progress</span>
                    <span className="text-2xl font-black text-foreground tabular-nums leading-none">{progressPercentage}%</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest block mb-1">Passage Length</span>
                    <span className="text-lg font-bold text-muted-foreground">{userInput.length} / {targetContent.length} chars</span>
                  </div>
                </div>
                <div className="h-4 w-full bg-muted rounded-full border border-border/50 p-1 shadow-inner overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-primary rounded-full shadow-sm"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    transition={{ type: "spring", stiffness: 60, damping: 15 }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Actions / Passage Tabs */}
            <div className="pt-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-primary" />
                </div>
                <h4 className="text-sm font-black text-muted-foreground uppercase tracking-widest">Available Passages</h4>
              </div>
              <div className="flex flex-wrap gap-4">
                {filteredPassages.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => resetPractice(p)}
                    className={cn(
                      "px-8 py-4 rounded-[2rem] border-2 transition-all duration-300 flex items-center gap-4 group relative overflow-hidden",
                      currentPassage.id === p.id
                        ? "bg-card border-primary text-primary shadow-xl shadow-primary/5"
                        : "bg-card border-border text-muted-foreground hover:border-primary/30 hover:bg-accent/40"
                    )}
                  >
                    <div className={cn(
                      "w-3 h-3 rounded-full transition-all duration-300",
                      currentPassage.id === p.id 
                        ? "bg-primary scale-125 shadow-[0_0_8px_rgba(var(--primary),0.6)]" 
                        : "bg-border group-hover:bg-muted-foreground/30"
                    )} />
                    <span className="font-bold relative z-10">{p.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Modern Results Display */}
      <AnimatePresence>
        {isFinished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-card w-full max-w-xl rounded-[48px] p-10 md:p-14 shadow-3xl border border-border relative overflow-hidden"
            >
              {/* Card Decoration Consistency */}
              <FlowerShape className="absolute top-0 right-0 w-80 h-80 opacity-5 text-emerald-500 -mr-20 -mt-20" />
              <SemiCircle className="absolute bottom-0 left-0 w-64 h-64 opacity-5 text-primary -ml-20 -mb-20" />

              <div className="relative z-10 text-center">
                <div className="w-24 h-24 rounded-[32px] bg-emerald-500 shadow-2xl shadow-emerald-500/30 flex items-center justify-center mx-auto mb-8 rotate-12 transition-transform hover:rotate-0 duration-700">
                  <Trophy className="w-12 h-12 text-white -rotate-12" />
                </div>
                
                <h2 className="text-5xl font-black text-foreground mb-2 tracking-tight">Phenomenal!</h2>
                <p className="text-muted-foreground font-medium text-lg mb-12 italic">&quot;Precision is the foundation of speed.&quot;</p>
                
                <div className="grid grid-cols-3 gap-6 mb-12">
                  <div className="bg-muted/30 p-8 rounded-[32px] border border-border shadow-sm">
                    <Zap className="w-5 h-5 text-blue-500 mx-auto mb-3" />
                    <p className="text-4xl font-black text-foreground mb-1 tabular-nums">{wpm}</p>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">WPM</p>
                  </div>
                  <div className="bg-muted/30 p-8 rounded-[32px] border border-border shadow-sm">
                    <Target className="w-5 h-5 text-emerald-500 mx-auto mb-3" />
                    <p className="text-4xl font-black text-foreground mb-1 tabular-nums">{accuracy}%</p>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Accuracy</p>
                  </div>
                  <div className="bg-muted/30 p-8 rounded-[32px] border border-border shadow-sm">
                    <Timer className="w-5 h-5 text-amber-500 mx-auto mb-3" />
                    <p className="text-4xl font-black text-foreground mb-1 tabular-nums">{getElapsedTime().split(':')[1] === '00' ? getElapsedTime().split(':')[0] + 'm' : getElapsedTime()}</p>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Time</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <Button 
                    className="w-full h-16 rounded-[20px] bg-gradient-primary text-white font-black text-lg uppercase tracking-widest shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all group border-none"
                    onClick={() => resetPractice()}
                  >
                    Practice Again
                    <RotateCcw className="ml-3 w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
                  </Button>
                  <Button 
                    variant="ghost"
                    className="w-full h-14 rounded-[20px] font-black text-muted-foreground hover:text-foreground uppercase tracking-widest text-xs"
                    onClick={() => setIsFinished(false)}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <TypingOnboarding 
        isOpen={isOnboardingOpen}
        onClose={completeOnboarding}
        onSelectLevel={(level) => {
          setSelectedDifficulty(level);
        }}
        onSelectWordCount={(count) => {
          setSelectedWordCount(count);
          resetPractice();
        }}
        onSelectTime={(time) => {
          setSelectedTime(time);
          resetPractice();
        }}
      />
      <Footer />
    </div>
  );
}
