"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Users, Award, MoveRight } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";

const FloatingCircle = ({ className, delay = 0 }: { className?: string; delay?: number }) => (
  <motion.div
    initial={{ y: 0 }}
    animate={{ y: [-10, 10, -10] }}
    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay }}
    className={className}
  />
);

const SemiCircle = () => (
  <svg className="absolute -top-24 -right-24 w-96 h-96 opacity-[0.08] pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" className="text-primary" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" className="text-primary" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute -bottom-32 -left-32 w-[30rem] h-[30rem] opacity-[0.08] pointer-events-none" viewBox="0 0 200 200" fill="none">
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

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-background pt-14">
      {/* Decorative Background Elements */}
      <SemiCircle />
      <FlowerShape />
      
      <div className="absolute top-40 left-[8%] z-0 hidden lg:block">
        <FloatingCircle className="w-12 h-12 rounded-full bg-black flex items-center justify-center opacity-5" />
        <div className="w-10 h-10 rounded-full border-2 border-primary absolute -bottom-4 -right-4 opacity-10" />
      </div>

      <div className="container mx-auto px-4 relative">
        {/* Top Centered Heading Section - Absolute Behind */}
        <div className="relative md:absolute inset-x-0 top-0 z-0 text-center pointer-events-none">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-6 bg-background/80 backdrop-blur-sm text-primary hover:bg-background border-none px-6 py-2 text-sm font-bold rounded-full shadow-sm">
                🚀 Ultimate IELTS Preparation Platform
              </Badge>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="text-5xl md:text-[8rem] font-black text-foreground/5 dark:text-foreground/10 leading-none tracking-tighter uppercase select-none"
            >
              IELTS WALLET
            </motion.h1>
            
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-7xl font-black text-foreground leading-[1.1] tracking-tight uppercase"
            >
              Master IELTS with <br />
              <span className="text-gradient-primary text-transparent bg-clip-text">
                AI Learning
              </span>
            </motion.h2>
          </div>
        </div>

        {/* 3-Column Content Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10 md:pt-40">
          
          {/* Left Column: Categories & Action */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="md:col-span-3 space-y-8 text-center md:text-left order-2 md:order-1"
          >
            <div className="space-y-5">
              {[
                { label: "WRITING REVIEW", active: true },
                { label: "SPEAKING MOCK", active: false },
                { label: "READING PRACTICE", active: false },
                { label: "LISTENING TEST", active: false }
              ].map((item) => (
                <div 
                  key={item.label} 
                  className={`text-base md:text-lg font-black tracking-widest transition-all duration-300 ${
                    item.active 
                      ? "text-foreground translate-x-2" 
                      : "text-muted-foreground/60 dark:text-muted-foreground hover:text-foreground cursor-pointer hover:translate-x-1"
                  }`}
                >
                  {item.label}
                  {item.active && <div className="h-1 w-12 bg-primary mt-1 hidden md:block" />}
                </div>
              ))}
            </div>
            
            <div className="pt-4">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-white px-8 py-7 h-auto rounded-xl shadow-xl shadow-primary/20 transition-all font-bold text-lg group w-full md:w-auto">
                Explore More
                <MoveRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </motion.div>

          {/* Center Column: Global Content / Image */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="md:col-span-6 relative order-1 md:order-2"
          >
            <div className="relative mx-auto max-w-[500px] md:max-w-none lg:max-w-[700px] md:-mt-20">
              {/* Soft Glow Background */}
              <div className="absolute inset-x-0 bottom-0 top-1/4 bg-gradient-to-b from-primary/30 via-primary/5 to-transparent blur-[120px] rounded-full scale-125" />
              
              <Image
                className="relative w-full h-auto drop-shadow-[0_35px_35px_rgba(0,0,0,0.25)] z-10 hover:scale-[1.05] transition-transform duration-700 ease-out"
                src="/assets/airobothero.png"
                alt="IELTS AI Assistant"
                width={1200}
                height={1200}
                priority
              />
            </div>
          </motion.div>

          {/* Right Column: Stats */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="md:col-span-3 space-y-12 order-3"
          >
            <div className="flex flex-col gap-10 md:items-start items-center">
              {/* Stat Item 1 */}
              <div className="flex items-center gap-5 group w-full justify-center md:justify-start">
                <div className="w-14 h-14 rounded-full bg-orange-500/10 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
                  <Star className="h-7 w-7 text-orange-500 fill-current" />
                </div>
                <div>
                  <div className="font-black text-2xl text-foreground leading-none">4.9/5</div>
                  <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mt-1">Overall Rating</div>
                </div>
              </div>

              {/* Stat Item 2 */}
              <div className="flex items-center gap-5 group w-full justify-center md:justify-start">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <div className="font-black text-2xl text-foreground leading-none">25,000+</div>
                  <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mt-1">Students</div>
                </div>
              </div>

              {/* Stat Item 3 */}
              <div className="flex items-center gap-5 group w-full justify-center md:justify-start">
                <div className="w-14 h-14 rounded-full bg-pink-500/10 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
                  <Award className="h-7 w-7 text-pink-500" />
                </div>
                <div>
                  <div className="font-black text-2xl text-foreground leading-none">94%</div>
                  <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mt-1">Success Rate</div>
                </div>
              </div>
            </div>

            {/* Bottom mini branding */}
            <div className="pt-8 border-t border-border flex justify-center md:justify-start items-center gap-6 opacity-40 dark:opacity-60 group">
              <div className="flex items-center gap-2 font-black text-sm tracking-tighter group-hover:opacity-100 transition-opacity">
                <div className="w-4 h-4 bg-foreground rounded-[2px]" /> 
                <span>ACADEMY</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-2 font-black text-sm tracking-tighter group-hover:opacity-100 transition-opacity">
                <div className="w-4 h-4 bg-primary rounded-[2px]" /> 
                <span>WALLET</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
