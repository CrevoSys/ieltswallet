"use client";

import { Award, BookOpen, LucideIcon, Target, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { SemiCircle } from "@/components/ui/DecorativeShapes";

interface StatsCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
}


// Strong ease-out: fast start reads as responsive, long settle reads as smooth.
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const StatsCard = ({ label, value, icon: Icon, delay = 0 }: StatsCardProps) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
      className="h-full"
    >
      <Card
        className={cn(
          "relative h-full rounded-[40px] border-none ring-1 ring-[#CCDCF1] dark:ring-primary/10 bg-[#3276C4]/80 dark:bg-[#1A3A67]/80 text-white shadow-none p-6 pb-14 flex flex-col items-center text-center overflow-hidden transition-[scale,translate,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:scale-[1.02] hover:-translate-y-1 active:scale-[0.98] active:duration-150 motion-reduce:hover:scale-100 motion-reduce:hover:translate-y-0 hover:shadow-xl hover:shadow-[#3572C6]/30 group"
        )}
      >
        {/* Decorative Background Shape */}
        <div className="text-white">
          <SemiCircle className="absolute top-0 right-0 w-32 h-32 opacity-10 -mr-12 -mt-12" />
        </div>

        {/* Cloud bank along the bottom: back layer fainter and offset for depth */}
        <svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-14 pointer-events-none fill-white">
          <g opacity="0.12" transform="translate(-12 -8)">
            <circle cx="30" cy="52" r="22" /><circle cx="72" cy="42" r="28" /><circle cx="120" cy="50" r="24" /><circle cx="168" cy="40" r="30" /><rect x="0" y="52" width="224" height="20" />
          </g>
          <g opacity="0.22">
            <circle cx="18" cy="56" r="18" /><circle cx="55" cy="48" r="22" /><circle cx="98" cy="54" r="20" /><circle cx="140" cy="46" r="24" /><circle cx="186" cy="54" r="20" /><rect x="0" y="56" width="200" height="10" />
          </g>
        </svg>

        {/* Icon */}
        <div className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center relative z-10 shadow-sm mb-4 transition-[rotate] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-12 motion-reduce:group-hover:rotate-0 bg-white"
        )}>
          <Icon className="w-7 h-7 text-cta stroke-[2.5px]" />
        </div>

        {/* Text Content */}
        <div className="relative z-10">
          <div className={cn(
            "text-3xl font-black mb-1 tracking-tight text-white"
          )}>
            {value}
          </div>
          <div className="text-white/75 font-bold text-sm tracking-wide uppercase">
            {label}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default StatsCard;

// Lives here (client side) because icon components can't be passed as props from a server page.
const stats = [
  { label: "Practice Tests", value: "500+", icon: BookOpen },
  { label: "Success Rate", value: "94%", icon: Target },
  { label: "Band Improvement", value: "1.5", icon: Award },
  { label: "Active Students", value: "25k+", icon: Users },
];

// Non-uniform stagger (shrinking gaps) so the row lands as one cascade, not a metronome.
const STAGGER = [0, 0.07, 0.12, 0.15];

export function StatsSection() {
  return (
    <section className="py-16 px-4 bg-background">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatsCard key={index} {...stat} delay={STAGGER[index]} />
          ))}
        </div>
      </div>
    </section>
  );
}

