"use client";

import { Award, BookOpen, LucideIcon, Target, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SemiCircle, FlowerShape } from "./ui/DecorativeShapes";

interface StatsCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
  index?: number;
}


const variants = [
  {
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    textColor: "text-[#00A3E0] dark:text-blue-400",
    shape: "flower"
  },
  {
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    textColor: "text-[#9333EA] dark:text-purple-400",
    shape: "semi-circle"
  },
  {
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    textColor: "text-[#2E7D32] dark:text-emerald-400",
    shape: "flower"
  },
  {
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    textColor: "text-[#D97706] dark:text-amber-400",
    shape: "semi-circle"
  }
];

const StatsCard = ({ label, value, icon: Icon, delay = 0, index = 0 }: StatsCardProps) => {
  const variant = variants[index % variants.length];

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
          "relative h-full rounded-[40px] border-none shadow-none p-6 flex flex-col items-center text-center overflow-hidden transition-all duration-300 hover:scale-[1.05] hover:shadow-xl group",
          variant.bg
        )}
      >
        {/* Decorative Background Shape */}
        <div className={variant.textColor}>
          {variant.shape === "semi-circle" ? (
            <SemiCircle className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-12 -mt-12" />
          ) : (
            <FlowerShape className="absolute top-0 right-0 w-36 h-36 opacity-20 -mr-12 -mt-12" />
          )}
        </div>

        {/* Icon */}
        <div className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center relative z-10 border-4 border-background shadow-sm mb-4 transition-transform duration-500 group-hover:rotate-12",
          variant.iconBg
        )}>
          <Icon className="w-7 h-7 text-white stroke-[2.5px]" />
        </div>

        {/* Text Content */}
        <div className="relative z-10">
          <div className={cn(
            "text-3xl font-black mb-1 tracking-tight",
            variant.textColor
          )}>
            {value}
          </div>
          <div className="text-muted-foreground font-bold text-sm tracking-wide uppercase">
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
    <section className="py-16 px-4 bg-muted/30">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatsCard key={index} {...stat} delay={index * 0.1} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

