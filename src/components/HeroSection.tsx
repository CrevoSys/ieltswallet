"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Headphones, BookOpen, PenTool, Mic, ArrowRight, Play, Flame, LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";
import { DevelopmentModal } from "./modals/DevelopmentModal";

const FloatingCircle = ({ className, delay = 0 }: { className?: string; delay?: number }) => (
  <motion.div
    initial={{ y: 0 }}
    animate={{ y: [-8, 8, -8] }}
    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay }}
    className={`${className || ""} transform-gpu`}
  />
);

interface ModuleCard {
  id: string;
  title: string;
  subtitle: string;
  rating: string;
  tag: string;
  icon: LucideIcon;
  image: string;
  gradientOverlay: string;
  cardBg: string;
  glowColor: string;
  badgeBg: string;
  buttonClass: string;
  href?: string;
  requiresDevModal?: boolean;
  featureName?: string;
}

const MODULES: ModuleCard[] = [
  {
    id: "speaking",
    title: "Speaking",
    subtitle: "AI Examiner & Live Matching",
    rating: "4.9",
    tag: "Live Audio",
    icon: Mic,
    image: "/assets/images/speakingg.webp",
    gradientOverlay: "from-purple-950/80 via-purple-900/30 to-transparent",
    cardBg: "bg-[#F5F0FF] dark:bg-purple-950/30",
    glowColor: "rgba(23, 89, 241, 0.35)",
    badgeBg: "bg-primary/90 text-white border-primary/40",
    buttonClass: "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-primary/30",
    href: "/speaking-practice",
  },
  {
    id: "listening",
    title: "Listening",
    subtitle: "Cambridge Audios & Dictation",
    rating: "4.8",
    tag: "500+ Audios",
    icon: Headphones,
    image: "/assets/images/listening.webp",
    gradientOverlay: "from-indigo-950/80 via-indigo-900/30 to-transparent",
    cardBg: "bg-[#EBF9FF] dark:bg-blue-950/30",
    glowColor: "rgba(23, 89, 241, 0.35)",
    badgeBg: "bg-primary/90 text-white border-primary/40",
    buttonClass: "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-primary/30",
    href: "/practice/cambridge",
  },
  {
    id: "reading",
    title: "Reading",
    subtitle: "Speed Practice & Timer",
    rating: "4.9",
    tag: "Real Tests",
    icon: BookOpen,
    image: "/assets/images/reading.webp",
    gradientOverlay: "from-blue-950/80 via-blue-900/30 to-transparent",
    cardBg: "bg-[#EEFAF3] dark:bg-emerald-950/30",
    glowColor: "rgba(137, 100, 207, 0.35)",
    badgeBg: "bg-primary/90 text-white border-primary/40",
    buttonClass: "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-primary/30",
    href: "/practice/cambridge",
  },
  {
    id: "writing",
    title: "Writing",
    subtitle: "Task 1 & 2 AI Evaluation",
    rating: "4.9",
    tag: "Instant Score",
    icon: PenTool,
    image: "/assets/images/writing.webp",
    gradientOverlay: "from-violet-950/80 via-violet-900/30 to-transparent",
    cardBg: "bg-[#FFF0F3] dark:bg-rose-950/30",
    glowColor: "rgba(137, 100, 207, 0.35)",
    badgeBg: "bg-primary/90 text-white border-primary/40",
    buttonClass: "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-primary/30",
    requiresDevModal: true,
    featureName: "Writing Evaluation AI",
  },
];

const HeroSection = () => {
  const router = useRouter();
  const [isDevModalOpen, setIsDevModalOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState("");
  const [hoveredCardIndex, setHoveredCardIndex] = useState<number | null>(1); // Default active card

  const handleCardClick = (module: ModuleCard) => {
    if (module.requiresDevModal) {
      setActiveFeature(module.featureName || module.title);
      setIsDevModalOpen(true);
    } else if (module.href) {
      router.push(module.href);
    }
  };

  return (
    <section className="relative overflow-hidden bg-background text-foreground pt-8 pb-16 md:pt-12 md:pb-24">
      {/* Sleek Grid Background Effect with Vignette Fade */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Fine Linear Grid Lines */}
        <div 
          className="absolute inset-0 opacity-[0.07] dark:opacity-[0.14] text-foreground [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,#000_50%,transparent_100%)]" 
          style={{
            backgroundImage: `
              linear-gradient(to right, currentColor 1px, transparent 1px),
              linear-gradient(to bottom, currentColor 1px, transparent 1px)
            `,
            backgroundSize: '44px 44px'
          }}
        />

        {/* Ambient Center Glow Beam */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[420px] bg-gradient-to-b from-primary/15 via-indigo-500/10 to-purple-500/5 blur-[120px] rounded-full pointer-events-none" />
      </div>

      <SemiCircle className="absolute -top-24 -right-24 w-96 h-96 opacity-[0.08] text-primary pointer-events-none" />
      <FlowerShape className="absolute -bottom-32 -left-32 w-[30rem] h-[30rem] opacity-[0.08] text-primary pointer-events-none" />

      {/* Floating Decorative Elements */}
      <div className="absolute top-24 left-[8%] z-0 hidden lg:block pointer-events-none">
        <FloatingCircle className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center backdrop-blur-sm" />
      </div>
      <div className="absolute top-36 right-[8%] z-0 hidden lg:block pointer-events-none">
        <FloatingCircle delay={2} className="w-14 h-14 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center backdrop-blur-sm" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        
        {/* Header Section */}
        <div className="max-w-4xl mx-auto text-center pt-2 md:pt-4 mb-8 md:mb-12">
          <motion.div initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="mb-4 md:mb-5 bg-primary/10 hover:bg-primary/15 text-primary border border-primary/20 px-4 md:px-5 py-1.5 text-xs md:text-sm font-bold rounded-full shadow-sm inline-flex items-center gap-2">
              <Flame className="w-4 h-4 text-primary fill-primary animate-pulse" />
              <span>4 Modules — Free Access</span>
            </Badge>
          </motion.div>
          
          <h1 
            className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight uppercase leading-[1.1] text-foreground animate-in fade-in slide-in-from-bottom-2 duration-500"
          >
            Build your higher study path with <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-600 to-purple-600">
              IELTS Wallet
            </span>
          </h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-4 md:mt-5 text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto font-medium px-4"
          >
            Be sure to try our selection of IELTS modules, carefully crafted to elevate your band score with AI evaluations and authentic exam practice.
          </motion.p>
        </div>

        {/* Nintendo Switch Style Animated Module Cards Deck */}
        <div className="relative mt-6 md:mt-10 max-w-6xl mx-auto">
          {/* Cards Deck Grid Container */}
          <div className="flex flex-col sm:flex-row flex-wrap md:flex-nowrap items-center justify-center gap-4 sm:gap-5 md:gap-5 lg:gap-6 py-6 px-2">
            {MODULES.map((module, index) => {
              const Icon = module.icon;
              const isHovered = hoveredCardIndex === index;
              
              // 3D fan-out tilt angles matching Nintendo Switch game selector demo screenshot
              const rotationDeg = index === 0 ? -5 : index === 1 ? -2 : index === 2 ? 2 : 5;
              const translateYOffset = index === 1 || index === 2 ? -6 : 4;

              return (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 30, rotateZ: rotationDeg }}
                  animate={{ 
                    opacity: 1, 
                    y: isHovered ? -20 : translateYOffset,
                    rotateZ: isHovered ? 0 : rotationDeg,
                    scale: isHovered ? 1.06 : 1,
                  }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 260, 
                    damping: 20,
                    delay: index * 0.1
                  }}
                  onMouseEnter={() => {
                    setHoveredCardIndex(index);
                    if (module.href) {
                      router.prefetch(module.href);
                    }
                  }}
                  onClick={() => handleCardClick(module)}
                  style={{
                    boxShadow: isHovered 
                      ? `0 20px 40px -10px ${module.glowColor}, 0 0 25px ${module.glowColor}` 
                      : '0 10px 25px -10px rgba(0,0,0,0.08)',
                  }}
                  className={`relative w-full sm:w-[260px] md:w-[220px] lg:w-[260px] h-[360px] sm:h-[390px] md:h-[410px] rounded-[28px] overflow-hidden cursor-pointer border transition-all duration-300 z-10 flex flex-col justify-between p-4 md:p-5 select-none transform-gpu ${
                    isHovered 
                      ? "border-primary/50 bg-card ring-2 ring-primary/20 z-30" 
                      : "border-border/80 bg-card hover:border-primary/30 z-10"
                  }`}
                >
                  {/* Card Artwork Image Container */}
                  <div className="absolute inset-0 z-0 overflow-hidden">
                    <Image
                      src={module.image}
                      alt={module.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 260px, 280px"
                      className={`object-cover transition-transform duration-700 ${
                        isHovered ? "scale-110" : "scale-100"
                      }`}
                      priority={index === 0}
                    />
                    {/* Soft gradient overlay for high contrast text readability */}
                    <div className={`absolute inset-0 bg-gradient-to-t ${module.gradientOverlay} transition-opacity duration-300`} />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/75" />
                  </div>

                  {/* Top Card Info Bar */}
                  <div className="relative z-10 flex items-center justify-between w-full">
                    {/* Category Tag */}
                    <span className={`text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full border backdrop-blur-md shadow-sm ${module.badgeBg}`}>
                      {module.tag}
                    </span>

                    {/* Rating Badge */}
                    <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="text-xs font-bold text-white">{module.rating}</span>
                    </div>
                  </div>

                  {/* Center Icon Decorative Float */}
                  <div className="relative z-10 my-auto flex justify-center opacity-85 group-hover:opacity-100 transition-opacity">
                    <div className={`w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-xl border border-white/40 transform transition-transform duration-300 ${isHovered ? 'scale-110 rotate-6' : ''}`}>
                      <Icon className="w-7 h-7 text-white drop-shadow-md" />
                    </div>
                  </div>

                  {/* Bottom Card Details */}
                  <div className="relative z-10 space-y-2">
                    <div>
                      <h2 className="text-2xl font-black text-white tracking-tight uppercase leading-tight drop-shadow-md">
                        {module.title}
                      </h2>
                      <p className="text-xs font-medium text-slate-200 line-clamp-1 mt-0.5">
                        {module.subtitle}
                      </p>
                    </div>

                    {/* Action Button */}
                    <div className="pt-2">
                      <Button
                        size="sm"
                        aria-label={`Start Practice - ${module.title}`}
                        className={`w-full rounded-xl font-extrabold text-xs uppercase tracking-wider py-2.5 h-auto transition-all duration-300 flex items-center justify-center gap-1.5 border-none ${
                          isHovered 
                            ? "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-lg shadow-primary/30 scale-[1.03]" 
                            : "bg-gradient-primary/90 hover:bg-gradient-primary text-white shadow-md shadow-primary/20"
                        }`}
                      >
                        <span>Start Practice</span>
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Module Switcher Tabs / Bottom Navigation */}
          <div className="flex items-center justify-center gap-2.5 mt-6 flex-wrap px-4">
            {MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              const isActive = hoveredCardIndex === idx;

              return (
                <button
                  key={mod.id}
                  onClick={() => setHoveredCardIndex(idx)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 border ${
                    isActive 
                      ? "bg-gradient-primary text-white border-transparent shadow-lg shadow-primary/25 scale-105" 
                      : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-primary"}`} />
                  <span>{mod.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Action & Bottom Branding */}
        <div className="mt-12 text-center flex flex-col items-center gap-6">
          <Button
            asChild
            size="lg"
            className="bg-gradient-primary hover:bg-gradient-primary-hover text-white font-extrabold text-base md:text-lg px-8 py-6 rounded-full shadow-xl shadow-primary/30 group hover:scale-105 active:scale-95 transition-all border-none"
          >
            <Link href="/materials" prefetch={true}>
              <span>Explore All Preparation Materials</span>
              <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>

          <div className="flex items-center justify-center gap-4 sm:gap-6 text-muted-foreground text-xs font-bold tracking-wider uppercase pt-4 border-t border-border/60 w-full max-w-md mx-auto">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              Real Exam Format
            </span>
            <span>•</span>
            <span>AI Band Scoring</span>
            <span>•</span>
            <span>Cambridge 1-19</span>
          </div>
        </div>

      </div>

      {/* Modal for feature under development */}
      <DevelopmentModal 
        isOpen={isDevModalOpen}
        onClose={() => setIsDevModalOpen(false)}
        feature={activeFeature}
      />
    </section>
  );
};

export default HeroSection;
