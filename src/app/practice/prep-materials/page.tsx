"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Library,
  BookText,
  Languages,
  FileText,
  Target,
  Sparkles,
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

const prepCategories = [
  {
    id: "vocabulary",
    title: "Topic Vocabulary",
    description:
      "Essential vocabulary lists organized by common IELTS topics — education, environment, technology, health, and more.",
    icon: Languages,
    badge: "Essential",
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    accent: "#3B82F6",
    items: ["Education & Learning", "Environment & Nature", "Technology & Innovation", "Health & Wellbeing"],
  },
  {
    id: "grammar",
    title: "Grammar Masterclass",
    description:
      "Comprehensive grammar guides covering all the key structures needed for Band 7+ scores.",
    icon: BookText,
    badge: "Advanced",
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    accent: "#10B981",
    items: ["Complex Sentences", "Conditional Structures", "Passive Voice", "Reported Speech"],
  },
  {
    id: "strategies",
    title: "Exam Strategies",
    description:
      "Expert tips and proven strategies for each skill module to maximize your band score.",
    icon: Target,
    badge: "Expert Tips",
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    accent: "#8B5CF6",
    items: ["Listening Strategies", "Reading Time Management", "Writing Templates", "Speaking Fluency"],
  },
  {
    id: "model-answers",
    title: "Model Answers",
    description:
      "Band 8-9 model answers for Writing and Speaking tasks with detailed examiner commentary.",
    icon: FileText,
    badge: "Band 8+",
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    accent: "#F59E0B",
    items: ["Task 1 Reports", "Task 2 Essays", "Speaking Part 2", "Speaking Part 3"],
  },
];

export default function PrepMaterialsPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle />
      <FlowerShape />

      <main className="pt-16 pb-20 px-4 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Back button */}
            <Link
              href="/practice"
              className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group inline-flex"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Practice
            </Link>

            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-12">
              <div className="space-y-4 max-w-2xl">
                <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-purple-500/10 text-foreground">
                  <Library className="w-3 h-3 mr-1" />
                  Expert Prep
                </Badge>
                <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                  Prep{" "}
                  <span className="text-gradient-primary">Materials</span>
                </h2>
                <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                  Handpicked resources to supplement your Cambridge practice.
                  Master vocabulary, grammar, and exam strategies.
                </p>
              </div>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {prepCategories.map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <Card
                    className={cn(
                      "relative h-full rounded-[48px] border-none shadow-none p-10 flex flex-col justify-between overflow-hidden transition-all duration-300",
                      category.bg
                    )}
                  >
                    <div style={{ color: category.accent }}>
                      <SmallFlowerShape />
                    </div>

                    <div className="flex justify-between items-start relative z-10 mb-6">
                      <div
                        className={cn(
                          "w-14 h-14 rounded-full flex items-center justify-center border-4 border-background shadow-sm",
                          category.iconBg
                        )}
                      >
                        <category.icon className="w-6 h-6 text-white stroke-[2.5px]" />
                      </div>
                      <Badge className="bg-background/60 text-foreground border-none px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase">
                        {category.badge}
                      </Badge>
                    </div>

                    <div className="relative z-10 flex-grow">
                      <h3 className="text-3xl font-black mb-3 text-foreground tracking-tight leading-tight">
                        {category.title}
                      </h3>
                      <p className="text-muted-foreground font-semibold mb-6 leading-relaxed">
                        {category.description}
                      </p>
                      <div className="space-y-2 mb-6">
                        {category.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 text-foreground font-bold text-sm"
                          >
                            <Sparkles className="w-4 h-4 text-primary flex-shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 pt-4">
                      <Button className="w-full h-14 rounded-2xl bg-background border-2 border-primary/10 text-primary hover:bg-background font-black text-[10px] uppercase tracking-widest transition-all">
                        Coming Soon
                      </Button>
                    </div>
                  </Card>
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
