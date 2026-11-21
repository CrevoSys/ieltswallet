"use client";

import { Award, BookOpen, LucideIcon, Target, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SemiCircle } from "./ui/DecorativeShapes";

interface StatsCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
}


const StatsCard = ({ label, value, icon: Icon, delay = 0 }: StatsCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="h-full"
    >
      <Card
        className={cn(
          "relative h-full rounded-[40px] border-none ring-1 ring-[#CCDCF1] dark:ring-primary/10 bg-[#3276C4]/80 text-white shadow-none p-6 pb-14 flex flex-col items-center text-center overflow-hidden transition-all duration-300 hover:scale-[1.05] hover:shadow-xl hover:shadow-[#3572C6]/30 group"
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
          "w-14 h-14 rounded-full flex items-center justify-center relative z-10 shadow-sm mb-4 transition-transform duration-500 group-hover:rotate-12 bg-white"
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

export function StatsSection() {
  return (
    <section className="py-16 px-4 bg-background">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatsCard key={index} {...stat} delay={index * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

