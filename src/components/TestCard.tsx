"use client";

import { 
  Headphones, 
  BookOpen, 
  PenTool, 
  Mic,
} from "lucide-react";
import React from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const WavyArrow = () => (
  <svg width="140" height="30" viewBox="0 0 140 30" fill="none" className="mb-8 opacity-90 mx-auto">
    <path 
      d="M5 25C20 25 25 5 45 5C65 5 70 25 90 25C110 25 115 5 130 5C135 5 137 10 138 15M138 15L132 12M138 15L134 22" 
      stroke="#FF6B6B" 
      strokeWidth="3.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-44 h-44 opacity-20 -mr-16 -mt-16 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute top-0 right-0 w-48 h-48 opacity-20 -mr-16 -mt-16 pointer-events-none" viewBox="0 0 200 200" fill="none">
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

const testTypes = [
  {
    title: "Listening Test",
    duration: "30-40 minutes",
    sections: 4,
    questions: 40,
    difficulty: "Intermediate",
    available: true,
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    icon: Headphones,
    shape: "flower",
    textColor: "text-[#00A3E0] dark:text-blue-400"
  },
  {
    title: "Reading Test",
    duration: "60 minutes",
    sections: 3,
    questions: 40,
    difficulty: "Advanced",
    available: true,
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    icon: BookOpen,
    shape: "semi-circle",
    textColor: "text-[#9333EA] dark:text-purple-400"
  },
  {
    title: "Writing Test",
    duration: "60 minutes",
    sections: 2,
    questions: 2,
    difficulty: "Advanced",
    available: true,
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    icon: PenTool,
    shape: "flower",
    textColor: "text-[#2E7D32] dark:text-emerald-400"
  },
  {
    title: "Speaking Test",
    duration: "11-14 minutes",
    sections: 3,
    questions: "",
    difficulty: "Upcoming",
    available: false,
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    icon: Mic,
    shape: "semi-circle",
    textColor: "text-[#D97706] dark:text-amber-400"
  },
];

export default function TestCard() {
  return (
    <section className="py-16 px-6 md:px-12 bg-background overflow-hidden" id="practice-tests">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-4xl md:text-5xl font-black mb-4 text-foreground leading-tight tracking-tight"
          >
            Practice Tests for Success
          </motion.h2>
          
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "circOut" }}
          >
            <WavyArrow />
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto font-medium"
          >
            Take full-length practice tests that simulate real IELTS exam conditions. 
            Improve your speed, accuracy, and confidence with our realistic test environment.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {testTypes.map((test, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className={cn(
                "relative rounded-[48px] border-none shadow-none p-7 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:scale-[1.02]",
                test.bg,
                !test.available && "opacity-80"
              )}>
                {/* Decorative Background Shape */}
                <div className={test.textColor}>
                  {test.shape === "semi-circle" ? <SemiCircle /> : <FlowerShape />}
                </div>
                
                <div className="flex justify-between items-start relative z-10">
                  <div className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center border-4 border-background shadow-sm",
                    test.iconBg
                  )}>
                    <test.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-bold px-3 py-1 rounded-full border-2",
                      test.difficulty === "Intermediate" 
                        ? "bg-background/50 border-amber-500 text-amber-700 dark:text-amber-500" 
                        : test.difficulty === "Upcoming"
                        ? "bg-background/50 border-muted-foreground/50 text-muted-foreground"
                        : "bg-background/50 border-rose-500 text-rose-700 dark:text-rose-500"
                    )}>
                    {test.difficulty}
                  </Badge>
                </div>

                <div className="relative z-10 mt-3">
                  <h3 className="text-2xl font-extrabold mb-3 text-foreground tracking-tight">
                    {test.title}
                  </h3>
                  <div className="space-y-2">
                     <div className="flex items-center gap-2 text-gray-700 font-semibold">
                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-50" />
                        <span>{test.duration}</span>
                     </div>
                     <div className="flex items-center gap-2 text-gray-700 font-semibold">
                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-50" />
                        <span>{test.sections} sections • {test.questions} questions</span>
                     </div>
                  </div>
                </div>

                <div className="mt-6 relative z-10">
                  {test.available ? (
                    <Button className="w-full rounded-2xl h-14 text-lg font-bold bg-gradient-primary hover:opacity-90 text-white transition-all transform active:scale-[0.98]">
                      Start Now
                    </Button>
                  ) : (
                    <Button variant="outline" disabled className="w-full rounded-2xl h-14 text-lg font-bold border-2 bg-transparent border-gray-400 text-gray-500">
                      Coming Soon
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
