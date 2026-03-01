"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Users, Award, MoveRight } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";
import { DevelopmentModal } from "./modals/DevelopmentModal";

const FloatingCircle = ({ className, delay = 0 }: { className?: string; delay?: number }) => (
  <motion.div
    initial={{ y: 0 }}
    animate={{ y: [-10, 10, -10] }}
    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay }}
    className={className}
  />
);


const HeroSection = () => {
  const router = useRouter();
  const [isDevModalOpen, setIsDevModalOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState("");

  const handleFeatureClick = (label: string) => {
    switch (label) {
      case "WRITING REVIEW":
        setActiveFeature("Writing Evaluation AI");
        setIsDevModalOpen(true);
        break;
      case "SPEAKING MOCK":
        router.push("/mock-tests");
        break;
      case "READING PRACTICE":
      case "LISTENING TEST":
        router.push("/practice/cambridge");
        break;
      default:
        break;
    }
  };

  return (
    <section className="relative overflow-hidden bg-background pt-10 md:pt-14">
      {/* Decorative Background Elements */}
      <SemiCircle className="absolute -top-24 -right-24 w-96 h-96 opacity-[0.08] text-primary" />
      <FlowerShape className="absolute -bottom-32 -left-32 w-[30rem] h-[30rem] opacity-[0.08] text-primary" />
      
      <div className="absolute top-40 left-[8%] z-0 hidden lg:block">
        <FloatingCircle className="w-12 h-12 rounded-full bg-black flex items-center justify-center opacity-5" />
        <div className="w-10 h-10 rounded-full border-2 border-primary absolute -bottom-4 -right-4 opacity-10" />
      </div>

      <div className="container mx-auto px-4 relative">
        {/* Top Centered Heading Section - Absolute on all screens */}
        <div className="absolute inset-x-0 top-0 z-0 text-center pointer-events-none">
          <div className="max-w-5xl mx-auto pt-4 md:pt-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-4 md:mb-6 bg-background/80 backdrop-blur-sm text-primary hover:bg-background border-none px-4 md:px-6 py-1.5 md:py-2 text-[10px] md:text-sm font-bold rounded-full shadow-sm">
                🚀 Ultimate IELTS Preparation Platform
              </Badge>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-[8rem] font-black text-foreground/10 dark:text-foreground/20 leading-none tracking-tighter uppercase select-none"
            >
              IELTS WALLET
            </motion.h1>
            
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-5xl lg:text-7xl font-black text-foreground leading-[1.1] tracking-tight uppercase"
            >
              Master IELTS with <br />
              <span className="text-gradient-primary text-transparent bg-clip-text">
                AI Learning
              </span>
            </motion.h2>
          </div>
        </div>

        {/* 3-Column Content Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10 pt-32 sm:pt-48 md:pt-60 lg:pt-40">
          
          {/* Left Column: Categories & Action */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="md:col-span-3 space-y-6 lg:space-y-8 text-center md:text-left order-2 md:order-1"
          >
            <div className="flex flex-col items-center md:items-start space-y-3 sm:space-y-4 md:space-y-5">
              {[
                { label: "WRITING REVIEW", active: true },
                { label: "SPEAKING MOCK", active: false },
                { label: "READING PRACTICE", active: false },
                { label: "LISTENING TEST", active: false }
              ].map((item) => (
                <div 
                  key={item.label} 
                  onClick={() => handleFeatureClick(item.label)}
                  className={`text-sm sm:text-base md:text-sm lg:text-lg font-black tracking-widest transition-all duration-300 cursor-pointer ${
                    item.active 
                      ? "text-foreground md:translate-x-2" 
                      : "text-muted-foreground/60 dark:text-muted-foreground hover:text-foreground hover:md:translate-x-1"
                  }`}
                >
                  {item.label}
                  {item.active && <div className="h-1 w-12 bg-primary mt-1 hidden md:block" />}
                  {item.active && <div className="h-0.5 w-8 bg-primary mt-0.5 mx-auto md:hidden" />}
                </div>
              ))}
            </div>
            
            <div className="pt-2 md:pt-4">
              <Button
                onClick={() => router.push("/materials")}
                size="sm"
                className="bg-primary hover:bg-primary/90 text-white py-3 md:py-3 lg:py-4 !px-6 lg:!px-8 h-auto rounded-full shadow-xl shadow-primary/20 transition-all font-bold text-base lg:text-lg group w-full sm:w-auto">
                Explore More
                <MoveRight className="ml-2 h-4 lg:h-5 w-4 lg:w-5 transition-transform group-hover:translate-x-1" />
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
            <div className="relative mx-auto max-w-[320px] sm:max-w-[450px] md:max-w-[500px] lg:max-w-[700px] -mt-16 sm:-mt-24 md:-mt-32 lg:-mt-20">
              {/* Soft Glow Background */}
              <div className="absolute inset-x-0 bottom-0 top-1/4 bg-gradient-to-b from-primary/30 via-primary/5 to-transparent blur-[80px] md:blur-[100px] lg:blur-[120px] rounded-full scale-125" />
              
              <Image
                className="relative w-full h-auto drop-shadow-[0_20px_20px_rgba(0,0,0,0.15)] md:drop-shadow-[0_25px_25px_rgba(0,0,0,0.20)] lg:drop-shadow-[0_35px_35px_rgba(0,0,0,0.25)] z-10 hover:scale-[1.05] transition-transform duration-700 ease-out"
                src="/assets/airobothero.png"
                alt="IELTS AI Assistant"
                width={1200}
                height={1200}
                priority
              />
            </div>
          </motion.div>

          {/* Right Column: Stats (Hidden on small mobile, adjusted for tablet) */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden md:block md:col-span-3 space-y-8 lg:space-y-12 order-3"
          >
            <div className="flex flex-col gap-6 lg:gap-10 md:items-start items-center">
              {/* Stat Item 1 */}
              <div className="flex items-center gap-4 lg:gap-5 group w-full justify-center md:justify-start">
                <div className="w-10 h-10 lg:w-14 lg:h-14 rounded-full bg-orange-500/10 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
                  <Star className="h-5 lg:h-7 w-5 lg:w-7 text-orange-500 fill-current" />
                </div>
                <div>
                  <div className="font-black text-xl lg:text-2xl text-foreground leading-none">4.9/5</div>
                  <div className="text-[10px] lg:text-sm font-bold text-muted-foreground uppercase tracking-wider mt-1">Overall Rating</div>
                </div>
              </div>

              {/* Stat Item 2 */}
              <div className="flex items-center gap-4 lg:gap-5 group w-full justify-center md:justify-start">
                <div className="w-10 h-10 lg:w-14 lg:h-14 rounded-full bg-primary/10 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
                  <Users className="h-5 lg:h-7 w-5 lg:w-7 text-primary" />
                </div>
                <div>
                  <div className="font-black text-xl lg:text-2xl text-foreground leading-none">25,000+</div>
                  <div className="text-[10px] lg:text-sm font-bold text-muted-foreground uppercase tracking-wider mt-1">Students</div>
                </div>
              </div>

              {/* Stat Item 3 */}
              <div className="flex items-center gap-4 lg:gap-5 group w-full justify-center md:justify-start">
                <div className="w-10 h-10 lg:w-14 lg:h-14 rounded-full bg-pink-500/10 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
                  <Award className="h-5 lg:h-7 w-5 lg:w-7 text-pink-500" />
                </div>
                <div>
                  <div className="font-black text-xl lg:text-2xl text-foreground leading-none">94%</div>
                  <div className="text-[10px] lg:text-sm font-bold text-muted-foreground uppercase tracking-wider mt-1">Success Rate</div>
                </div>
              </div>
            </div>

            {/* Bottom mini branding */}
            <div className="pt-6 lg:pt-8 border-t border-border flex justify-center md:justify-start items-center gap-4 lg:gap-6 opacity-40 dark:opacity-60 group">
              <div className="flex items-center gap-2 font-black text-[10px] lg:text-sm tracking-tighter group-hover:opacity-100 transition-opacity">
                <div className="w-3 h-3 lg:w-4 lg:h-4 bg-foreground rounded-[2px]" /> 
                <span>ACADEMY</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-2 font-black text-[10px] lg:text-sm tracking-tighter group-hover:opacity-100 transition-opacity">
                <div className="w-3 h-3 lg:w-4 lg:h-4 bg-primary rounded-[2px]" /> 
                <span>WALLET</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      
      <DevelopmentModal 
        isOpen={isDevModalOpen}
        onClose={() => setIsDevModalOpen(false)}
        feature={activeFeature}
      />
    </section>
  );
};


export default HeroSection;
