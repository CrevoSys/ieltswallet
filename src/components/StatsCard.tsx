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


const StatsCard = ({ label, value, icon: Icon, delay = 0, index = 0 }: StatsCardProps) => {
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
          "relative h-full rounded-[40px] border border-[#1759F1]/10 bg-[#1759F1]/[0.05] dark:bg-[#1759F1]/10 shadow-none p-6 flex flex-col items-center text-center overflow-hidden transition-all duration-300 hover:scale-[1.05] hover:shadow-xl hover:shadow-[#1759F1]/10 group"
        )}
      >
        {/* Decorative Background Shape */}
        <div className="text-[#1759F1] dark:text-[#8964CF]">
          {index % 2 ? (
            <SemiCircle className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-12 -mt-12" />
          ) : (
            <FlowerShape className="absolute top-0 right-0 w-36 h-36 opacity-20 -mr-12 -mt-12" />
          )}
        </div>

        {/* Icon */}
        <div className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center relative z-10 border-4 border-background shadow-sm mb-4 transition-transform duration-500 group-hover:rotate-12 bg-gradient-primary"
        )}>
          <Icon className="w-7 h-7 text-white stroke-[2.5px]" />
        </div>

        {/* Text Content */}
        <div className="relative z-10">
          <div className={cn(
            "text-3xl font-black mb-1 tracking-tight text-gradient-primary"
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
    <section className="py-16 px-4 bg-background">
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

