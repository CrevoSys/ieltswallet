"use client";

import { Clock, PenTool, Mic, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    title: "Timed Mock Tests",
    description: "Experience real IELTS conditions with auto-submission and precise timing.",
    icon: Clock,
  },
  {
    title: "AI Writing Review",
    description: "Get instant feedback on grammar, vocabulary, and band score predictions.",
    icon: PenTool,
  },
  {
    title: "Accent Matcher",
    description: "Practice pronunciation with AI-powered accent comparison.",
    icon: Mic,
  },
  {
    title: "AI Study Assistant",
    description: "24/7 chatbot for vocabulary, grammar, and study strategies.",
    icon: MessageCircle,
  },
];

export default function FeatureCard() {
  return (
    <section className="py-20 md:py-24 px-4 bg-background" id="features">
      <div className="container mx-auto max-w-6xl grid lg:grid-cols-[2fr_3fr] gap-12 lg:gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight leading-[1.05] text-foreground">
            Comprehensive <br className="hidden sm:inline" />
            IELTS <span className="text-gradient-primary">Preparation</span>
          </h2>
          <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed max-w-md">
            Master all four IELTS skills with our AI-powered platform. Get personalized feedback, practice with real
            test conditions, and track your progress to achieve your target band score.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-4 md:gap-5">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: "easeOut" }}
              className="group rounded-3xl border border-border bg-card p-6 md:p-7 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-[#3572C6]/30 hover:shadow-xl hover:shadow-[#3572C6]/10"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-md shadow-[#3572C6]/20">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-bold text-muted-foreground/60 tabular-nums">0{index + 1}</span>
              </div>
              <h3 className="mt-8 text-xl font-extrabold tracking-tight text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm md:text-[15px] text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
