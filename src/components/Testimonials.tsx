"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  image: string;
  quote: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "Band 8.5 Achiever",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "IELTSWallet has completely changed how I approach learning. The lessons are clear, easy to follow, and I actually enjoy every step of the process.",
  },
  {
    id: 2,
    name: "James Wilson",
    role: "Graduate Student",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "The personalized feedback on my writing tasks was a game-changer. I went from a 6.5 to a 7.5 in just three weeks of intensive practice.",
  },
  {
    id: 3,
    name: "Elena Rodriguez",
    role: "Medical Professional",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "As a doctor, I had very limited time. The bite-sized lessons and mobile-friendly interface allowed me to study during my breaks effectively.",
  },
  {
    id: 4,
    name: "David Park",
    role: "Engineering Student",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "The mock tests are incredibly realistic. They really helped me manage my time better and get rid of the exam-day jitters. Highly recommended!",
  },
  {
    id: 5,
    name: "Amira Hassan",
    role: "Business Analyst",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "Practical tips for the speaking section were invaluable. The platform's AI tools gave me the confidence I needed to express myself fluently.",
  },
  {
    id: 6,
    name: "Michael Brown",
    role: "University Applicant",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "I was struggling with the Reading section, but the strategies taught here are world-class. My score improved significantly and I got into my dream uni.",
  },
  {
    id: 7,
    name: "Yuki Tanaka",
    role: "Exchange Student",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "The community support is amazing. Being able to interact with other students and share experiences made the whole journey much less lonely.",
  },
  {
    id: 8,
    name: "Liam O'Connor",
    role: "Postgrad Scholar",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "IELTSWallet provides the most comprehensive resources I've found online. The depth of the material is impressive and very well structured.",
  },
  {
    id: 9,
    name: "Aisha Khan",
    role: "Band 8.0 Scorer",
    image: "https://plus.unsplash.com/premium_photo-1673792686302-7555a74de717?q=80&w=987&auto=format&fit=crop",
    quote: "The speaking practice feature is incredibly helpful. It feels like talking to a real examiner, which helped me overcome my nervousness.",
  },
  {
    id: 10,
    name: "Marcus Schmidt",
    role: "PhD Candidate",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "High-quality material and very intuitive UI. I managed to balance my PhD research and IELTS prep thanks to the flexible study plan.",
  },
  {
    id: 11,
    name: "Sofia Rossi",
    role: "Marketing Manager",
    image: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "I achieved my target score on the first attempt! The writing feedback is exceptionally detailed and pointed out exactly where I needed to improve.",
  },
  {
    id: 12,
    name: "Chen Wei",
    role: "Undergrad Student",
    image: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "This platform is a goldmine for IELTS aspirants. The vocabulary lists and grammar exercises are top-notch and very easy to learn.",
  },
];

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Positions for original desktop orbit
  const positions = [
    { x: -440, y: -70, size: 45 },  
    { x: -300, y: -10, size: 65 },  
    { x: -400, y: 140, size: 65 },  
    { x: -180, y: 100, size: 40 },  
    { x: 400, y: -70, size: 65 },   
    { x: 300, y: 10, size: 40 },    
    { x: 450, y: 110, size: 75 },   
    { x: 280, y: 160, size: 45 },
    { x: -150, y: -180, size: 50 }, 
    { x: 150, y: -150, size: 55 },  
    { x: -500, y: 50, size: 40 },   
    { x: 520, y: 30, size: 50 },    
  ];

  const getPosition = (index: number) => {
    if (index === activeIndex) return { x: 0, y: 50, size: 180, z: 20, opacity: 1 };
    const otherIdx = index > activeIndex ? index - 1 : index;
    const pos = positions[otherIdx % positions.length];
    return { x: pos.x, y: pos.y, size: pos.size, z: 10, opacity: 1 };
  };

  return (
    <section className="py-24 px-4 relative overflow-hidden bg-background">
      {/* Background Ripple Effect */}
      <div className="absolute inset-0 z-0">
        {/* 14x34 covers the section; 20x40 rendered 800 cells and stuttered on scroll */}
        <BackgroundRippleEffect rows={14} cols={34} />
      </div>

      {/* Animated Gradient Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-40">
        <motion.div 
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-[-10%] left-[-5%] w-[40rem] h-[40rem] bg-blue-500/10 rounded-full blur-[60px] transform-gpu" 
        />
        <motion.div 
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -100, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-[-10%] right-[-5%] w-[45rem] h-[45rem] bg-purple-500/10 rounded-full blur-[60px] transform-gpu" 
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10 animate-gradient-xy opacity-70" />
      </div>

      <div className="container mx-auto max-w-7xl relative z-10">
        {/* Header Text */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-6 tracking-tight">
            What Our Learners Say
          </h2>
          <p className="text-lg text-muted-foreground font-medium">
            Our clients send smiles with our services &mdash; and we love it!
          </p>
        </div>

        {isMobile ? (
          /* Mobile Carousel View */
          <div className="relative pb-12">
            <div 
              className="flex overflow-x-auto snap-x snap-mandatory gap-6 no-scrollbar px-4"
              ref={scrollRef}

            >
              {testimonials.map((t) => (
                <div 
                  key={t.id}
                  className="min-w-[85vw] md:min-w-[400px] snap-center"
                >
                  <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-8 h-full flex flex-col items-center text-center shadow-2xl transition-all duration-300 hover:border-primary/30">
                    <div className="relative w-24 h-24 mb-6 rounded-full ring-4 ring-primary/20 overflow-hidden shadow-xl">
                      <Image 
                        src={t.image} 
                        alt={t.name} 
                        fill 
                        className="object-cover"
                      />
                    </div>
                    <Quote className="w-10 h-10 text-primary/20 mb-4" />
                    <p className="text-lg text-foreground mb-8 italic flex-grow">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div>
                      <h4 className="font-bold text-xl text-foreground">{t.name}</h4>
                      <p className="text-primary font-semibold">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Mobile Controls */}
            <div className="flex justify-center gap-4 mt-8">
              <button 
                onClick={() => {
                  scrollRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
                }}
                className="p-3 rounded-full bg-card border border-border hover:bg-primary hover:text-white transition-all shadow-lg active:scale-90"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                onClick={() => {
                  scrollRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
                }}
                className="p-3 rounded-full bg-card border border-border hover:bg-primary hover:text-white transition-all shadow-lg active:scale-90"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        ) : (
          /* Original Desktop Orbit View */
          <div className="relative h-[600px] flex items-center justify-center">
            
            {/* Orbital Circle Line matching image style */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <svg className="w-[1000px] h-[600px] opacity-20" viewBox="0 0 1000 600">
                 <circle cx="500" cy="800" r="750" fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="4 4" className="animate-[spin_60s_linear_infinite]" style={{ transformOrigin: '500px 800px' }} />
                 <circle cx="500" cy="800" r="600" fill="none" stroke="#2563eb" strokeWidth="1" className="animate-[spin_40s_linear_infinite_reverse]" style={{ transformOrigin: '500px 800px' }} />
              </svg>
              <div className="absolute bottom-[-100px] w-full h-[600px] bg-gradient-to-t from-blue-500/5 to-transparent blur-3xl pointer-events-none" />
            </div>

            {/* Profile Avatars Layout */}
            <div className="relative w-full h-full flex items-center justify-center">
              {testimonials.map((t, i) => {
                const pos = getPosition(i);
                const isActive = i === activeIndex;

                return (
                  <div
                    key={t.id}
                    onClick={() => setActiveIndex(i)}
                    style={{
                      transform: `translate(${pos.x}px, ${pos.y}px)`,
                      zIndex: pos.z,
                      opacity: pos.opacity,
                      transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)"
                    }}
                    className="absolute cursor-pointer group transform-gpu"
                  >
                    <div
                      style={{
                        width: `${pos.size}px`,
                        height: `${pos.size}px`,
                      }}
                      className={`relative rounded-full bg-card shadow-xl overflow-hidden border-2 border-background transition-all duration-500 will-change-transform transform-gpu ${
                        isActive 
                          ? "ring-8 ring-blue-500/20 shadow-[0_0_40px_rgba(37,99,235,0.2)] scale-100" 
                          : "grayscale group-hover:grayscale-0 group-hover:scale-110 group-active:scale-95"
                      }`}
                    >
                      <div className="relative w-full h-full">
                        <Image
                          src={t.image}
                          alt={t.name}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quotes Section at the Bottom */}
            <div className="absolute bottom-[20px] left-1/2 -translate-x-1/2 w-full max-w-4xl px-8 text-center bg-transparent">
              <div className="flex flex-col items-center">
                <div className="flex justify-center items-center gap-6 group">
                  {/* Quotation mark left */}
                  <span className="text-primary text-7xl font-serif opacity-20 leading-none h-10 select-none transition-transform group-hover:-translate-x-2">&ldquo;</span>
                  
                  <AnimatePresence mode="wait">
                    <motion.p 
                      key={activeIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.5 }}
                      className="text-xl md:text-xl text-foreground leading-relaxed max-w-2xl"
                    >
                      {testimonials[activeIndex].quote}
                    </motion.p>
                  </AnimatePresence>

                  {/* Quotation mark right */}
                  <span className="text-primary text-7xl font-serif opacity-20 leading-none h-10 select-none translate-y-4 transition-transform group-hover:translate-x-2">&rdquo;</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
