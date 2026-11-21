"use client";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Star, Headphones, BookOpen, PenTool, Mic, ArrowRight, Play, LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";
import { DevelopmentModal } from "./modals/DevelopmentModal";

gsap.registerPlugin(SplitText);

// Resting fan-out tilt per card (Nintendo Switch game-selector look); the intro cancels it to stack cards flush.
const cardTilt = (index: number) => ({
  rotation: index === 0 ? -5 : index === 1 ? -2 : index === 2 ? 2 : 5,
  y: index === 1 || index === 2 ? -6 : 4,
});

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
  const [hoveredCardIndex, setHoveredCardIndex] = useState<number | null>(null); // set to 1 (default active card) once the intro finishes

  const titleRef = useRef<HTMLHeadingElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  // Intro: title words rise out of a mask; cards start piled in the centre, then fan out left and right.
  // Layout effect so the stack is set before first paint (title and cards are hidden in markup until then).
  useLayoutEffect(() => {
    const title = titleRef.current;
    const row = rowRef.current;
    if (!title || !row) return;
    const cards = Array.from(row.children) as HTMLElement[];
    const ctx = gsap.context(() => {
      gsap.set(title, { visibility: "visible" });
      gsap.set(cards, { opacity: 1 }); // cards stay opaque; the row fades instead, so lower cards never show through
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setHoveredCardIndex(1);
        return;
      }
      const split = SplitText.create(title, { type: "words", mask: "words" });
      const rb = row.getBoundingClientRect();
      const boxes = cards.map((card) => card.getBoundingClientRect()); // read all before writing to avoid layout thrash
      cards.forEach((card, i) => {
        const b = boxes[i];
        const tilt = cardTilt(i);
        gsap.set(card, {
          scale: 0.92,
          force3D: true,
          // Cancel each card's own tilt so the pile is perfectly flush and hides the cards beneath.
          x: rb.left + rb.width / 2 - (b.left + b.width / 2),
          y: rb.top + rb.height / 2 - (b.top + b.height / 2) - tilt.y,
          rotation: -tilt.rotation,
          zIndex: i,
        });
      });
      gsap
        .timeline({ onComplete: () => setHoveredCardIndex(1) })
        .from(split.words, { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.07 }, 0)
        .from(row, { opacity: 0, duration: 0.4, ease: "power1.out" }, 0)
        .to(
          cards,
          { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.1, ease: "expo.out", stagger: { each: 0.05, from: "center" }, clearProps: "transform,zIndex" },
          0.1
        );
    });
    return () => ctx.revert();
  }, []);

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
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.07] text-foreground [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,#000_50%,transparent_100%)]" 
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

      <div className="container mx-auto px-4 relative z-10">
        
        <h1
          ref={titleRef}
          className="invisible max-w-4xl mx-auto text-center pt-2 md:pt-6 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-[1.05] text-foreground"
        >
          Build your higher study path <br className="hidden sm:inline" />
          with <span className="text-primary">IELTS Wallet</span>
        </h1>

        {/* Nintendo Switch Style Animated Module Cards Deck */}
        <div className="relative mt-6 md:mt-10 max-w-6xl mx-auto">
          {/* Cards Deck Grid Container */}
          <div ref={rowRef} className="flex flex-col sm:flex-row flex-wrap md:flex-nowrap items-center justify-center gap-4 sm:gap-5 md:gap-5 lg:gap-6 py-6 px-2">
            {MODULES.map((module, index) => {
              const Icon = module.icon;
              const isHovered = hoveredCardIndex === index;
              
              const { rotation: rotationDeg, y: translateYOffset } = cardTilt(index);

              return (
                // Wrapper owns the GSAP intro transform; the motion.div inside owns hover.
                <div key={module.id} className="w-full sm:w-auto opacity-0">
                <motion.div
                  initial={false}
                  animate={{ 
                    opacity: 1, 
                    y: isHovered ? -20 : translateYOffset,
                    rotateZ: isHovered ? 0 : rotationDeg,
                    scale: isHovered ? 1.06 : 1,
                  }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 500,
                    damping: 30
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
                  className={`relative w-full sm:w-[260px] md:w-[220px] lg:w-[260px] h-[360px] sm:h-[390px] md:h-[410px] rounded-[28px] overflow-hidden cursor-pointer border transition-[border-color,box-shadow] duration-200 z-10 flex flex-col justify-between p-4 md:p-5 select-none transform-gpu ${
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
                      priority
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
                </div>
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
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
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
