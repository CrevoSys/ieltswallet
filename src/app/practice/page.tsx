"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import {
  BookOpen,
  Library,
  Sparkles,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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

const SemiCircle = () => (
  <svg
    className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
    <circle
      cx="200"
      cy="0"
      r="100"
      fill="currentColor"
      className="text-primary"
    />
    <circle
      cx="200"
      cy="0"
      r="140"
      stroke="currentColor"
      strokeWidth="2"
      strokeDasharray="12 12"
      className="text-primary"
    />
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

const resources = [
  {
    id: "cambridge",
    title: "Cambridge IELTS Books",
    description:
      "Official practice materials from Cambridge (Books 1–19). The gold standard for IELTS preparation with authentic test formats.",
    badge: "Official Books",
    icon: BookOpen,
    href: "/practice/cambridge",
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    accent: "#3B82F6",
    features: [
      "Books 1-19 Available",
      "Authentic Test Format",
      "Full Answer Keys",
    ],
  },
  {
    id: "prep",
    title: "Prep Materials",
    description:
      "Handpicked resources including vocabulary lists, grammar guides, and expert strategy documents for band 8+.",
    badge: "Expert Prep",
    icon: Library,
    href: "/practice/prep-materials",
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    accent: "#8B5CF6",
    features: [
      "Topic Specific Vocab",
      "Grammar Masterclass",
      "Band 8+ Strategies",
    ],
  },
];

export default function PracticePage() {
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
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-16">
              <div className="space-y-6 max-w-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-card shadow-lg flex items-center justify-center border border-border">
                    <GraduationCap className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                      Practice Hub
                    </span>
                    <p className="text-sm font-black text-foreground">
                      Choose Your Learning Path
                    </p>
                  </div>
                </div>
                <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                  Practice{" "}
                  <span className="text-gradient-primary">Resources</span>
                </h1>
                <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                  Select a resource category to begin your targeted IELTS
                  preparation journey.
                </p>
              </div>
            </div>

            {/* Resource Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {resources.map((resource, index) => (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <Link href={resource.href} className="block h-full">
                    <Card
                      className={cn(
                        "relative h-full rounded-[48px] border-none shadow-none p-10 flex flex-col justify-between overflow-hidden transition-all duration-300 cursor-pointer",
                        resource.bg
                      )}
                    >
                      <div style={{ color: resource.accent }}>
                        <SmallFlowerShape />
                      </div>

                      <div className="flex justify-between items-start relative z-10 mb-8">
                        <div
                          className={cn(
                            "w-16 h-16 rounded-full flex items-center justify-center border-4 border-background shadow-sm",
                            resource.iconBg
                          )}
                        >
                          <resource.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                        </div>
                        <Badge className="bg-background/60 text-foreground border-none px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase">
                          {resource.badge}
                        </Badge>
                      </div>

                      <div className="relative z-10 flex-grow">
                        <h3 className="text-4xl font-black mb-4 text-foreground tracking-tight leading-tight">
                          {resource.title}
                        </h3>
                        <p className="text-muted-foreground font-semibold mb-8 leading-relaxed text-lg">
                          {resource.description}
                        </p>
                        <div className="space-y-3 mb-8">
                          {resource.features.map((feature, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 text-foreground font-bold"
                            >
                              <Sparkles className="w-5 h-5 text-primary" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="relative z-10 pt-4">
                        <Button className="w-full h-16 rounded-2xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-primary/20 group">
                          Explore Now
                          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
