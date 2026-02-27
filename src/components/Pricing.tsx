"use client";

import React from "react";
import { 
  BookOpen, 
  Library, 
  Star,
  CheckCircle2
} from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const WavyArrow = () => (
  <svg width="140" height="30" viewBox="0 0 140 30" fill="none" className="mb-8 opacity-90 mx-auto">
    <path 
      d="M5 25C20 25 25 5 45 5C65 5 70 25 90 25C110 25 115 5 130 5C135 5 137 10 138 15M138 15L132 12M138 15L134 22" 
      stroke="#FF6B6B" 
      strokeWidth="3.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-44 h-44 opacity-20 -mr-16 -mt-16 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute top-0 right-0 w-48 h-48 opacity-20 -mr-16 -mt-16 pointer-events-none" viewBox="0 0 200 200" fill="none">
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

const pricingPlans = [
  {
    title: "Free Access",
    badge: "Books 1-5",
    price: "0",
    description: "Start your preparation with the first 5 Cambridge books",
    features: [
      "20 complete practice tests",
      "5 Credits for AI evaluation",
      "Standard timer functionality"
    ],
    buttonText: "Current Package",
    variant: "current",
    bg: "bg-[#E0F7FF]",
    iconBg: "bg-[#7BDDFF]",
    icon: BookOpen,
    shape: "flower",
    textColor: "text-[#00A3E0]"
  },
  {
    title: "Premium Access",
    badge: "Individual",
    price: "200",
    description: "Complete access to all Cambridge materials for individuals",
    features: [
      "76 complete practice tests",
      "50 Credits/Month",
      "Progress tracking",
      "Priority AI feedback"
    ],
    buttonText: "Upgrade to Premium",
    variant: "premium",
    bg: "bg-[#F7E0FF]",
    iconBg: "bg-[#D8B4FE]",
    icon: Library,
    shape: "semi-circle",
    textColor: "text-[#9333EA]"
  },
  {
    title: "Institute Plan",
    badge: "Institute",
    price: "500",
    description: "Multi-user access for coaching centers and institutes",
    features: [
      "Unlimited student accounts",
      "White-label reports",
      "Bulk credit management",
      "Institution dashboard"
    ],
    buttonText: "Get Started",
    variant: "outline",
    bg: "bg-[#E8F5E9]",
    iconBg: "bg-[#81C784]",
    icon: Star,
    shape: "flower",
    textColor: "text-[#2E7D32]"
  }
];

const Pricing = () => {
  return (
    <section className="py-16 px-6 md:px-12 bg-blue-50 bg-gradient-card overflow-hidden" id="pricing">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-4xl md:text-5xl font-black mb-4 text-gray-900 leading-tight tracking-tight"
          >
            Flexible Pricing Plans
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "circOut" }}
          >
            <WavyArrow />
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto font-medium"
          >
            Choose the plan that suits your IELTS preparation needs. 
            All plans include access to authentic practice materials.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className={cn(
                "relative h-full rounded-[48px] border-none shadow-none p-8 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:scale-[1.02]",
                plan.bg,
                plan.variant === "premium" && "shadow-glow ring-1 ring-primary/20",
                plan.variant === "current" && "ring-2 ring-sky-400"
              )}>
                {/* Decorative Background Shape */}
                <div className={plan.textColor}>
                  {plan.shape === "semi-circle" ? <SemiCircle /> : <FlowerShape />}
                </div>

                <div className="flex justify-between items-start relative z-10 mb-6">
                  <div className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center border-4 border-white shadow-sm",
                    plan.iconBg
                  )}>
                    <plan.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-bold px-4 py-1.5 rounded-full border-2 bg-white/50",
                      plan.variant === "premium" 
                        ? "border-primary/50 text-primary" 
                        : "border-gray-400 text-gray-700"
                    )}>
                    {plan.badge}
                  </Badge>
                </div>

                <div className="relative z-10 flex-grow">
                  <h3 className="text-2xl font-extrabold mb-1 text-gray-900 tracking-tight">
                    {plan.title}
                  </h3>
                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-3xl font-black text-gray-900">{plan.price}</span>
                    <span className="text-sm font-bold text-gray-500">{plan.price === "0" ? "BDT" : "Tk/Month"}</span>
                  </div>
                  <p className="text-sm text-gray-600 font-semibold mb-6 leading-relaxed">
                    {plan.description}
                  </p>
                  
                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-gray-700 font-semibold text-sm">
                        <CheckCircle2 className={cn("w-4 h-4", plan.textColor)} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 relative z-10">
                  {plan.variant === "premium" ? (
                    <Button className="w-full rounded-2xl h-14 text-lg font-bold bg-gradient-primary hover:opacity-90 text-white transition-all transform active:scale-[0.98] shadow-lg shadow-primary/20">
                      {plan.buttonText}
                    </Button>
                  ) : plan.variant === "current" ? (
                    <Button variant="outline" className="w-full rounded-2xl h-14 text-lg font-bold border-2 bg-white border-sky-400 text-sky-600 cursor-default hover:bg-white">
                      {plan.buttonText}
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full rounded-2xl h-14 text-lg font-bold border-2 bg-white/20 hover:bg-white/40 border-black/5 text-gray-800 transition-all">
                      {plan.buttonText}
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;

