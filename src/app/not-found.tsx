"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MoveLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";

const PlugIllustration = () => (
  <svg
    viewBox="0 0 500 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full max-w-xl h-auto pointer-events-none drop-shadow-xl"
  >
    {/* Left Cable */}
    <motion.path
      d="M50 120C100 120 120 40 170 40C200 40 215 90 220 110"
      stroke="#4C3398"
      strokeWidth="10"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 1, ease: "easeInOut" }}
    />
    {/* Female Plug End */}
    <motion.rect
      x="200"
      y="110"
      width="40"
      height="50"
      rx="20"
      fill="url(#plugGradient)"
      transform="rotate(-15 220 135)"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.5 }}
    >
      <div className="flex gap-2 p-2">
        <div className="w-2 h-2 rounded-full bg-slate-800" />
        <div className="w-2 h-2 rounded-full bg-slate-800" />
      </div>
    </motion.rect>
    <path d="M228 140 A 3 3 0 1 0 234 140 A 3 3 0 1 0 228 140" fill="#2D1B69" opacity="0.5" />
    <path d="M245 145 A 3 3 0 1 0 251 145 A 3 3 0 1 0 245 145" fill="#2D1B69" opacity="0.5" />

    {/* Right Cable */}
    <motion.path
      d="M450 100C400 100 380 180 330 180C300 180 285 130 280 110"
      stroke="#4C3398"
      strokeWidth="10"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 1, ease: "easeInOut" }}
    />
    {/* Male Plug End */}
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.7, duration: 0.5 }}
    >
      <rect
        x="260"
        y="105"
        width="40"
        height="40"
        rx="10"
        fill="url(#plugGradient)"
        transform="rotate(15 280 125)"
      />
      {/* Prongs */}
      <rect x="252" y="112" width="12" height="6" rx="3" fill="#4B3B8B" transform="rotate(15 280 125)" />
      <rect x="252" y="128" width="12" height="6" rx="3" fill="#4B3B8B" transform="rotate(15 280 125)" />
    </motion.g>

    <defs>
      <linearGradient id="plugGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3572C6" />
        <stop offset="100%" stopColor="#3572C6" />
      </linearGradient>
    </defs>
  </svg>
);

export default function NotFound() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-background overflow-hidden relative">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <SemiCircle className="absolute top-10 left-10 w-64 h-64 text-primary/[0.03] dark:text-primary/[0.05] rotate-45" />
        <FlowerShape className="absolute bottom-10 right-10 w-96 h-96 text-primary/[0.03] dark:text-primary/[0.05]" />
        
        {/* Subtle Gradient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[140px]" />
      </div>

      <div className="w-full max-w-4xl z-10 flex flex-col items-center text-center relative mt-[-50px]">
        {/* Large Faint 404 in Background */}
        <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none translate-y-[-20px]">
          <h1 className="text-[15rem] md:text-[25rem] font-black text-primary/[0.07] dark:text-primary/[0.12] leading-none tracking-tighter">
            404
          </h1>
        </div>

        {/* Cable Illustration */}
        <div className="relative z-10 w-full flex justify-center mb-8">
           <PlugIllustration />
        </div>

        {/* Text Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="space-y-4 mb-12 relative z-20"
        >
          <h2 className="text-4xl md:text-6xl font-black text-foreground tracking-tight">
            Lost in the IELTS Loop?
          </h2>
          <p className="text-xl text-muted-foreground font-semibold max-w-xl mx-auto leading-relaxed">
            Even top band candidates occasionally lose their way. <br className="hidden md:block" />
            Let&apos;s get you back on track for your target score.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto relative z-20"
        >
          <Button
            asChild
            variant="default"
            size="lg"
            className="rounded-full px-12 h-16 text-xl font-black transition-all hover:scale-105 active:scale-95 bg-gradient-primary border-none text-white shadow-2xl shadow-primary/20"
          >
            <Link href="/">
              <Home className="mr-3 h-6 w-6" />
              Return Home
            </Link>
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => window.history.back()}
            className="rounded-full px-12 h-16 text-xl font-black border-2 transition-all hover:scale-105 active:scale-95 bg-background/50 backdrop-blur-sm hover:bg-muted dark:bg-slate-900/40"
          >
            <MoveLeft className="mr-3 h-6 w-6" />
            Go Back
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
