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
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

const SmallFlowerShape = () => (
  <svg
    className="absolute top-0 right-0 w-36 h-36 opacity-20 -mr-8 -mt-8 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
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

const SmallSemiCircle = () => (
  <svg
    className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-8 -mt-8 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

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

const modules = [
  {
    id: "listening",
    name: "Listening",
    description:
      "Master listening with real test recordings and interactive question types. Practice all 4 parts.",
    icon: Headphones,
    badge: "4 Tests",
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    accent: "#00A3E0",
  },
  {
    id: "reading",
    name: "Reading",
    description:
      "Academic and General training passages with time-saving reading techniques.",
    icon: BookText,
    badge: "4 Tests",
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    accent: "#2E7D32",
  },
  {
    id: "writing",
    name: "Writing",
    description:
      "Task 1 & 2 practice with model answers and band score criteria.",
    icon: PenTool,
    badge: "4 Tests",
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    accent: "#9333EA",
  },
  {
    id: "speaking",
    name: "Speaking",
    description:
      "Practice all 3 parts of the speaking test with sample cue cards and prompts.",
    icon: Mic2,
    badge: "4 Tests",
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    accent: "#D97706",
  },
];

export default function BookPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const { bookId } = use(params);
  const bookNumber = bookId.replace("book", "");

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
              href="/practice/cambridge"
              className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group inline-flex"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Books
            </Link>

            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-12">
              <div className="space-y-4 max-w-2xl">
                <div className="flex items-center gap-3">
                  <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-blue-500/10 text-foreground">
                    <BookOpen className="w-3 h-3 mr-1" />
                    Cambridge IELTS {bookNumber}
                  </Badge>
                </div>
                <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                  Skill{" "}
                  <span className="text-gradient-primary">Modules</span>
                </h2>
                <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                  Choose a module to practice from Cambridge IELTS Book{" "}
                  {bookNumber}. Each module contains 4 complete tests.
                </p>
              </div>
            </div>

            {/* Module Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {modules.map((mod, index) => (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Link
                    href={`/practice/cambridge/${bookId}/${mod.id}`}
                  >
                    <Card
                      className={cn(
                        "p-8 rounded-[48px] border-none shadow-none flex flex-col justify-between h-[420px] overflow-hidden transition-all duration-500 relative group cursor-pointer hover:ring-2 hover:ring-primary/20",
                        mod.bg
                      )}
                    >
                      <div style={{ color: mod.accent }}>
                        {index % 2 === 0 ? (
                          <SmallFlowerShape />
                        ) : (
                          <SmallSemiCircle />
                        )}
                      </div>
                      <div className="flex justify-between items-start relative z-10">
                        <div
                          className={cn(
                            "w-14 h-14 rounded-full flex items-center justify-center border-4 border-background shadow-sm transition-transform duration-500 group-hover:scale-110",
                            mod.iconBg
                          )}
                        >
                          <mod.icon className="w-6 h-6 text-white stroke-[2.5px]" />
                        </div>
                        <Badge className="px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border-none bg-background/50 text-primary">
                          {mod.badge}
                        </Badge>
                      </div>
                      <div className="space-y-4 relative z-10">
                        <h4 className="text-2xl font-black text-foreground tracking-tight leading-tight">
                          {mod.name}
                        </h4>
                        <p className="text-sm text-muted-foreground font-semibold leading-relaxed">
                          {mod.description}
                        </p>
                        <Button className="w-full h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 shadow-sm mt-4 bg-background border-2 border-primary/10 text-primary hover:bg-background">
                          Start Practicing
                        </Button>
                      </div>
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
