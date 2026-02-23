"use client";

import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
  index?: number;
}

const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-12 -mt-12 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute top-0 right-0 w-36 h-36 opacity-20 -mr-12 -mt-12 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const variants = [
  {
    bg: "bg-[#E0F7FF]",
    iconBg: "bg-[#7BDDFF]",
    textColor: "text-[#00A3E0]",
    shape: "flower"
  },
  {
    bg: "bg-[#F7E0FF]",
    iconBg: "bg-[#D8B4FE]",
    textColor: "text-[#9333EA]",
    shape: "semi-circle"
  },
  {
    bg: "bg-[#E8F5E9]",
    iconBg: "bg-[#81C784]",
    textColor: "text-[#2E7D32]",
    shape: "flower"
  },
  {
    bg: "bg-[#FFF4D2]",
    iconBg: "bg-[#FFCC3D]",
    textColor: "text-[#D97706]",
    shape: "semi-circle"
  }
];

const StatsCard = ({ label, value, icon: Icon, delay = 0, index = 0 }: StatsCardProps) => {
  const variant = variants[index % variants.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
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
          {variant.shape === "semi-circle" ? <SemiCircle /> : <FlowerShape />}
        </div>

        {/* Icon */}
        <div className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center relative z-10 border-4 border-white shadow-sm mb-4 transition-transform duration-500 group-hover:rotate-12",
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
          <div className="text-gray-600 font-bold text-sm tracking-wide uppercase">
            {label}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default StatsCard;

