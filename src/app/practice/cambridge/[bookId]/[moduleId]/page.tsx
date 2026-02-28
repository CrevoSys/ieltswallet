"use client";

import React from "react";
import { use } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import {
  Headphones,
  BookText,
  PenTool,
  Mic2,
  ChevronLeft,
  FileText,
  ArrowRight,
  Clock,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

const SemiCircle = () => (
  <svg
    className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
    <circle cx="200" cy="0" r="100" fill="currentColor" className="text-primary" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" className="text-primary" />
  </svg>
);

const FlowerShape = () => (
  <svg
    className="absolute bottom-0 left-0 w-[45rem] h-[45rem] opacity-[0.05] -ml-40 -mb-40 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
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

const moduleConfig: Record<
  string,
  {
    name: string;
    icon: React.ElementType;
    color: string;
    bgColor: string;
    iconBg: string;
    duration: string;
    questions: number;
  }
> = {
  listening: {
    name: "Listening",
    icon: Headphones,
    color: "#3B82F6",
    bgColor: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    duration: "30 min",
    questions: 40,
  },
  reading: {
    name: "Reading",
    icon: BookText,
    color: "#10B981",
    bgColor: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    duration: "60 min",
    questions: 40,
  },
  writing: {
    name: "Writing",
    icon: PenTool,
    color: "#8B5CF6",
    bgColor: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    duration: "60 min",
    questions: 2,
  },
  speaking: {
    name: "Speaking",
    icon: Mic2,
    color: "#F59E0B",
    bgColor: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    duration: "11-14 min",
    questions: 3,
  },
};

const tests = [
  { id: 1, title: "Test 1", description: "Complete practice test with all 4 parts" },
  { id: 2, title: "Test 2", description: "Complete practice test with all 4 parts" },
  { id: 3, title: "Test 3", description: "Complete practice test with all 4 parts" },
  { id: 4, title: "Test 4", description: "Complete practice test with all 4 parts" },
];

export default function ModulePage({
  params,
}: {
  params: Promise<{ bookId: string; moduleId: string }>;
}) {
  const { bookId, moduleId } = use(params);
  const bookNumber = bookId.replace("book", "");
  const config = moduleConfig[moduleId] || moduleConfig.listening;
  const ModuleIcon = config.icon;

  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle />
      <FlowerShape />

      <main className="pt-16 pb-20 px-4 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Back button */}
            <Link
              href={`/practice/cambridge/${bookId}`}
              className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group inline-flex"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Modules
            </Link>

            {/* Header */}
            <div className="mb-12">
              <div className="flex items-center gap-6 mb-6">
                <div
                  className={cn(
                    "w-20 h-20 rounded-[32px] flex items-center justify-center shadow-lg",
                    config.iconBg
                  )}
                  style={{
                    boxShadow: `0 20px 40px -12px ${config.color}30`,
                  }}
                >
                  <ModuleIcon className="w-10 h-10 text-white stroke-[2.5px]" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-primary/10 text-foreground">
                      Cambridge {bookNumber}
                    </Badge>
                  </div>
                  <h2 className="text-5xl md:text-6xl font-black text-foreground tracking-tighter leading-none">
                    {config.name}{" "}
                    <span className="text-gradient-primary">Tests</span>
                  </h2>
                </div>
              </div>
              <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed max-w-2xl">
                Select a test to begin. Each test contains 4 parts with{" "}
                {config.questions} questions in total.
              </p>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-4 mb-10">
              {[
                {
                  icon: FileText,
                  label: "Tests Available",
                  value: "4 Tests",
                },
                {
                  icon: Clock,
                  label: "Duration",
                  value: config.duration,
                },
                {
                  icon: Target,
                  label: "Questions per Test",
                  value: `${config.questions} Questions`,
                },
              ].map((stat) => (
                <Card
                  key={stat.label}
                  className="p-6 rounded-[24px] bg-card border border-border flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                      {stat.label}
                    </span>
                    <p className="text-lg font-black text-foreground">
                      {stat.value}
                    </p>
                  </div>
                </Card>
              ))}
            </div>

            {/* Test Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {tests.map((test, index) => (
                <motion.div
                  key={test.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <Link
                    href={`/practice/cambridge/${bookId}/${moduleId}/test${test.id}`}
                  >
                    <Card
                      className={cn(
                        "p-8 rounded-[40px] border-none shadow-none flex flex-col gap-6 overflow-hidden transition-all duration-500 relative group cursor-pointer",
                        config.bgColor
                      )}
                    >
                      {/* Decorative background number */}
                      <div className="absolute -right-4 -top-4 text-[120px] font-black opacity-[0.05] leading-none pointer-events-none select-none">
                        {test.id}
                      </div>

                      <div className="flex justify-between items-start relative z-10">
                        <div className="flex items-center gap-4">
                          <div
                            className={cn(
                              "w-14 h-14 rounded-full flex items-center justify-center border-4 border-background shadow-sm group-hover:scale-110 transition-transform duration-500",
                              config.iconBg
                            )}
                          >
                            <ModuleIcon className="w-6 h-6 text-white stroke-[2.5px]" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-black text-foreground tracking-tight">
                              {test.title}
                            </h3>
                            <p className="text-sm font-semibold text-muted-foreground">
                              {test.description}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 relative z-10">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs font-bold">
                            {config.duration}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Target className="w-4 h-4" />
                          <span className="text-xs font-bold">
                            {config.questions} Questions
                          </span>
                        </div>
                      </div>

                      <Button className="w-full h-14 rounded-2xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-primary/20 group/btn relative z-10">
                        Start Test
                        <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
