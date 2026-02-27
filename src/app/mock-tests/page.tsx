"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { 
  Trophy, 
  Timer, 
  BookOpen, 
  PenTool, 
  Headphones, 
  Mic2, 
  Clock, 
  Sparkles,
  ArrowRight,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Types
interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface TestModule {
  id: string;
  name: string;
  icon: React.ElementType;
  duration: string;
  questions: number;
  status: 'available' | 'attempted' | 'upcoming';
  accent: string;
  bg: string;
  iconBg: string;
}

// Mock Data
const modules: TestModule[] = [
  {
    id: "listening",
    name: "Listening",
    icon: Headphones,
    duration: "30 mins",
    questions: 40,
    status: 'available',
    accent: "#3B82F6",
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400"
  },
  {
    id: "reading",
    name: "Reading",
    icon: BookOpen,
    duration: "60 mins",
    questions: 40,
    status: 'attempted',
    accent: "#8B5CF6",
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400"
  },
  {
    id: "writing",
    name: "Writing",
    icon: PenTool,
    duration: "60 mins",
    questions: 2,
    status: 'available',
    accent: "#10B981",
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400"
  },
  {
    id: "speaking",
    name: "Speaking",
    icon: Mic2,
    duration: "11-14 mins",
    questions: 3,
    status: 'upcoming',
    accent: "#F59E0B",
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400"
  },
];

// Components
const SmallSemiCircle = () => (
  <svg className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-8 -mt-8 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const SmallFlowerShape = () => (
  <svg className="absolute top-0 right-0 w-36 h-36 opacity-20 -mr-8 -mt-8 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" className="text-primary" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" className="text-primary" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute bottom-0 left-0 w-[45rem] h-[45rem] opacity-[0.05] -ml-40 -mb-40 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        className="text-primary"
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const CountdownUnit = ({ value, label }: { value: number, label: string }) => (
  <div className="flex flex-col items-center p-4 min-w-[100px] rounded-3xl bg-card/50 backdrop-blur-md border border-border shadow-xl">
    <span className="text-4xl md:text-5xl font-black text-foreground tabular-nums">
      {value.toString().padStart(2, '0')}
    </span>
    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1">
      {label}
    </span>
  </div>
);

export default function MockTestRouterPage() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [testStatus, setTestStatus] = useState<'upcoming' | 'live' | 'completed'>('upcoming');

  const nextTestDate = useMemo(() => {
    const date = new Date();
    date.setHours(date.getHours() + 1);
    return date;
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = nextTestDate.getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        setIsLive(true);
        setTestStatus('live');
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setIsLive(false);
        setTestStatus('upcoming');
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [nextTestDate]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle />
      <FlowerShape />

      <main className="pt-28 pb-20 px-4 relative z-10">
        <div className="container mx-auto max-w-7xl">
          
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6 max-w-2xl"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-card shadow-lg flex items-center justify-center border border-border">
                  <Trophy className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Simulation Engine</span>
                  <p className="text-sm font-black text-foreground">Advanced IELTS Testing Environment</p>
                </div>
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                Mock Test <span className="text-gradient-primary">Dashboard</span>
              </h1>
              <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                Complete simulation of the actual IELTS exam environment. Take full tests or focus on specific modules.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-end gap-3"
            >
              <div className="flex items-center gap-3 px-6 py-3 bg-card/80 backdrop-blur-md rounded-2xl border border-border shadow-sm">
                  {/* Students Practicing Avatars */}
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center overflow-hidden">
                        <Image 
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 15}`} 
                          alt="User" 
                          width={32} 
                          height={32}
                        />
                      </div>
                    ))}
                  </div>
                <span className="text-xs font-black text-foreground tabular-nums">1,284 students practicing</span>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              </div>
            </motion.div>
          </div>

          {/* Featured Countdown Test */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-16"
          >
            <div className="relative p-1.5 rounded-[48px] bg-card border border-border shadow-[0_32px_64px_-16px_rgba(23,89,241,0.08)] overflow-hidden">
              <div className="relative p-8 md:p-12 rounded-[40px] bg-card flex flex-col lg:flex-row items-center justify-between gap-10">
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className={cn(
                      "px-4 py-1.5 rounded-full border-2 font-black text-[10px] tracking-[0.2em] uppercase",
                      isLive 
                        ? "bg-green-500/10 border-green-500/20 text-green-600" 
                        : "bg-primary/10 border-primary/20 text-primary"
                    )}>
                      {isLive ? "● Test Is Live Now" : "Upcoming Test"}
                    </Badge>
                    <span className="text-xs font-medium text-muted-foreground">Next Scheduled: Today, 10:00 PM</span>
                  </div>
                  <h2 className="text-4xl font-black text-foreground tracking-tight">
                    {isLive ? "Elite Grand Mock #14" : "Next Opportunity Starts In"}
                  </h2>
                </div>

                <div className="flex gap-3 md:gap-4 scale-90 md:scale-100">
                  {timeLeft ? (
                    <>
                      <CountdownUnit value={timeLeft.days} label="Days" />
                      <CountdownUnit value={timeLeft.hours} label="Hours" />
                      <CountdownUnit value={timeLeft.minutes} label="Mins" />
                      <CountdownUnit value={timeLeft.seconds} label="Secs" />
                    </>
                  ) : null}
                </div>

                <div className="w-full lg:w-auto">
                  <Button 
                    variant={isLive ? "default" : "secondary"}
                    className={cn(
                      "w-full lg:w-auto h-20 px-12 rounded-3xl text-lg font-black uppercase tracking-widest transition-all active:scale-95 group relative overflow-hidden",
                      isLive 
                        ? "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1" 
                        : "bg-muted text-muted-foreground border border-border"
                    )}
                    disabled={!isLive}
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      {isLive ? "Start Grand Test" : "Opening Soon"}
                      <ArrowRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
                    </span>
                  </Button>
                </div>
              </div>
            </div>
          </motion.section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Full Mock Test Card - Left */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-12 xl:col-span-5"
            >
            <Card className="h-full rounded-[48px] bg-blue-50 dark:bg-blue-950/20 p-10 md:p-12 border-none shadow-none relative overflow-hidden group transition-all duration-300 hover:scale-[1.02]">
                <div className="text-[#3B82F6]">
                  <SmallFlowerShape />
                </div>
                
                <div className="relative z-10 flex flex-col h-full justify-between gap-12">
                  <div className="space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="w-16 h-16 rounded-full bg-blue-200 dark:bg-blue-400 flex items-center justify-center border-4 border-background shadow-sm">
                        <Target className="w-8 h-8 text-white stroke-[2.5px]" />
                      </div>
                      <div className="flex flex-col gap-2 items-end">
                        <Badge className="bg-background/60 text-blue-600 dark:text-blue-400 border-none px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase transition-colors">
                          Full Simulation
                        </Badge>
                        <Badge className={cn(
                          "px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border border-background/60 transition-all bg-background/40",
                          testStatus === 'live' ? "text-green-600 border-green-400/30" : "text-muted-foreground"
                        )}>
                          {testStatus}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="pt-4">
                      <h3 className="text-5xl font-black tracking-tight leading-none italic text-foreground mb-4">
                        Full <br /> Mock Test
                      </h3>
                      <p className="text-muted-foreground text-lg font-medium leading-relaxed max-w-sm">
                        A complete 2 hour 45 minute exam simulation covering all four modules with real-time scoring.
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-8 pt-4">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Duration</span>
                          <span className="text-xl font-black text-foreground">165 Mins</span>
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Total Marks</span>
                          <span className="text-xl font-black text-foreground">40 / Module</span>
                       </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center gap-3 text-sm font-black text-muted-foreground group/feedback pointer-events-none">
                      <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
                      <span>Unlock AI Feedback & Band Score</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Button className="h-16 rounded-2xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-primary/20">
                        Start New
                      </Button>
                      <Button variant="outline" className="h-16 rounded-2xl border-border bg-background/50 text-foreground hover:bg-background font-black text-xs uppercase tracking-widest transition-all active:scale-95">
                        Resume
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Module Tests Grid - Right */}
            <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-8">
               <div className="flex items-center justify-between px-4">
                  <h3 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-3">
                    <Timer className="w-6 h-6 text-primary" />
                    Module Focused Tests
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Progress</span>
                    <div className="w-40 h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "25%" }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full bg-gradient-primary" 
                      />
                    </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {modules.map((module, index) => (
                    <motion.div
                      key={module.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                    >
                      <Card className={cn(
                        "p-10 rounded-[48px] border-none shadow-none flex flex-col justify-between h-[360px] overflow-hidden transition-all duration-500 hover:scale-[1.02] relative",
                        module.bg
                      )}>
                        {/* Decorative Background Shape */}
                        <div style={{ color: module.accent }}>
                          {index % 2 === 0 ? <SmallFlowerShape /> : <SmallSemiCircle />}
                        </div>

                        <div className="flex justify-between items-start relative z-10">
                          <div className={cn(
                            "w-16 h-16 rounded-full flex items-center justify-center border-4 border-background shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3",
                            module.iconBg
                          )}>
                            <module.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                          </div>
                          
                          <Badge className={cn(
                            "px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border-none transition-transform duration-300 bg-background/50",
                            module.status === 'attempted' ? "text-green-600" :
                            module.status === 'upcoming' ? "text-muted-foreground" :
                            "text-primary"
                          )}>
                            {module.status}
                          </Badge>
                        </div>

                        <div className="space-y-6 relative z-10">
                          <div>
                            <h4 className="text-2xl font-black text-foreground tracking-tight">{module.name}</h4>
                            <div className="flex items-center gap-4 mt-2">
                              <span className="text-[10px] font-black text-muted-foreground flex items-center gap-1.5 uppercase tracking-widest bg-background/40 px-3 py-1 rounded-full">
                                <Clock className="w-3.5 h-3.5" /> {module.duration}
                              </span>
                              <span className="text-[10px] font-black text-muted-foreground flex items-center gap-1.5 uppercase tracking-widest bg-background/40 px-3 py-1 rounded-full">
                                <Target className="w-3.5 h-3.5" /> {module.questions} Qs
                              </span>
                            </div>
                          </div>

                          <Button 
                            className={cn(
                              "w-full h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 shadow-sm",
                             module.status === 'attempted' 
                               ? "bg-card border-2 border-primary/20 text-primary hover:bg-primary/5" 
                               : module.status === 'upcoming'
                               ? "bg-muted text-muted-foreground cursor-not-allowed border border-border shadow-none"
                               : "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-primary/20 hover:shadow-primary/40"
                            )}
                            disabled={module.status === 'upcoming'}
                          >
                            {module.status === 'attempted' ? 'Retake Module' : 
                             module.status === 'upcoming' ? 'Coming Soon' : 'Start Module'}
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

    </div>
  );
}
