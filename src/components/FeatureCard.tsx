"use client";

import { 
  Clock, 
  PenTool, 
  Mic, 
  MessageCircle
} from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const WavyArrow = () => (
  <svg width="140" height="30" viewBox="0 0 140 30" fill="none" className="mb-8 opacity-90">
    <path 
      d="M5 25C20 25 25 5 45 5C65 5 70 25 90 25C110 25 115 5 130 5C135 5 137 10 138 15M138 15L132 12M138 15L134 22" 
      stroke="#8964CF" 
      strokeWidth="3.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-44 h-44 opacity-20 -mr-16 -mt-16 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="#8B5CF6" />
    <circle cx="200" cy="0" r="140" stroke="#8B5CF6" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute top-0 right-0 w-48 h-48 opacity-20 -mr-16 -mt-16 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="#8B5CF6" 
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const features = [
  {
    title: "Timed Mock Tests",
    description: "Experience real IELTS conditions with auto-submission and precise timing.",
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    icon: Clock,
    shape: "flower"
  },
  {
    title: "AI Writing Review",
    description: "Get instant feedback on grammar, vocabulary, and band score predictions.",
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    icon: PenTool,
    shape: "semi-circle"
  },
  {
    title: "Accent Matcher",
    description: "Practice pronunciation with AI-powered accent comparison.",
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    icon: Mic,
    shape: "flower"
  },
  {
    title: "AI Study Assistant",
    description: "24/7 chatbot for vocabulary, grammar, and study strategies.",
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    icon: MessageCircle,
    shape: "semi-circle"
  }
];

export default function FeatureCard() {
  const [activeTab, setActiveTab] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Automatic Carousel Logic
  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const width = scrollRef.current.children[0]?.clientWidth || 350;
        const gap = 24;
        let nextIndex = activeTab + 1;
        
        // Loop back to start if we exceed the last index
        if (nextIndex >= features.length) {
          nextIndex = 0;
        }
        
        scrollRef.current.scrollTo({
          left: nextIndex * (width + gap),
          behavior: 'smooth'
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeTab]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      const width = scrollRef.current.children[0]?.clientWidth || 350;
      const gap = 24;
      
      // Calculate index based on scroll position
      let index = Math.round(scrollLeft / (width + gap));
      
      // Ensure we hit the last index if we're near the end of scroll
      if (scrollLeft + clientWidth >= scrollWidth - 10) {
        index = features.length - 1;
      }
      
      if (index !== activeTab) {
        setActiveTab(index);
      }
    }
  };

  return (
    <section className="py-16 px-6 md:px-12 bg-background overflow-hidden" id="features">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
        {/* Left Side: Original Heading & Description */}
        <div className="lg:w-2/5 text-left">
          <motion.h2 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-4xl md:text-5xl font-black mb-4 text-foreground leading-tight tracking-tight"
          >
            Comprehensive <br /> IELTS Preparation
          </motion.h2>
          
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "circOut" }}
            style={{ originX: 0 }}
          >
            <WavyArrow />
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg text-muted-foreground leading-relaxed max-w-md font-medium"
          >
            Master all four IELTS skills with our AI-powered platform. Get personalized feedback, practice with real test conditions, and track your progress to achieve your target band score.
          </motion.p>
        </div>

        {/* Right Side: Carousel with Original Features */}
        <div className="lg:w-3/5 w-full">
          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide no-scrollbar"
            style={{ 
                scrollbarWidth: 'none', 
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch'
            }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="flex-shrink-0 w-[85%] sm:w-[350px] snap-start"
              >
                <Card className={cn(
                  "relative h-[340px] rounded-[48px] border-none shadow-none p-10 flex flex-col justify-between overflow-hidden transition-transform duration-300",
                  feature.bg
                )}>
                  {/* Decorative Background Shape */}
                  {feature.shape === "semi-circle" ? <SemiCircle /> : <FlowerShape />}
                  
                  {/* Icon */}
                  <div className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center relative z-10 border-4 border-background shadow-sm",
                    feature.iconBg
                  )}>
                    <feature.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                  </div>

                  {/* Text Content */}
                  <div className="relative z-10">
                    <h3 className="text-2xl font-extrabold mb-3 text-foreground tracking-tight">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground font-semibold leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Pagination Dots */}
          <div className="flex gap-3 mt-6 justify-start ml-4">
            {features.map((_, i) => {
              return (
                <button 
                  key={i}
                  onClick={() => {
                      if (scrollRef.current) {
                          const width = scrollRef.current.children[0]?.clientWidth || 350;
                          const gap = 24;
                          scrollRef.current.scrollTo({
                              left: i * (width + gap),
                              behavior: 'smooth'
                          });
                      }
                  }}
                  className={cn(
                    "h-3 rounded-full transition-all duration-500",
                    activeTab === i ? "w-14 bg-primary" : "w-8 bg-muted hover:bg-muted/80"
                  )}
                  aria-label={`Go to slide ${i + 1}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
