"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, HelpCircle, MessageCircle, Info, HelpCircle as QuestionIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    id: 1,
    question: "Is IELTS Wallet provide certificates?",
    answer:
      "No, IELTS Wallet does not provide official certificates. We are an online-based IELTS practice platform, so certification facilities are not included. However, we do provide detailed feedback and personalized learning summaries to help you track your progress and improve effectively.",
  },
  {
    id: 2,
    question: "Is IELTS Wallet available offline?",
    answer:
      "IELTS Wallet is designed as an online-based IELTS practice supporter. Currently, we are not available offline, as our platform focuses on delivering real-time practice and updated content through online access.",
  },
  {
    id: 3,
    question: "How does IELTS Wallet help improve my band score?",
    answer:
      "IELTS Wallet uses AI-powered assessment tools to analyze your performance across all four IELTS modules (Listening, Reading, Writing, Speaking). We provide personalized feedback, identify your weak areas, and create custom study plans with targeted practice exercises to help you achieve your desired band score.",
  },
  {
    id: 4,
    question: "What IELTS test formats do you support?",
    answer:
      "IELTS Wallet supports both IELTS Academic and IELTS General Training formats. Our platform includes comprehensive preparation materials for all test components, with specialized content tailored to each format's requirements and scoring criteria.",
  },
  {
    id: 5,
    question: "Can I track my progress and improvement over time?",
    answer:
      "Absolutely! IELTS Wallet features a comprehensive progress tracking system that monitors your performance across all modules. You can view detailed analytics, track your band score improvements, see time spent on different sections, and get insights into your learning patterns with visual charts and reports.",
  },
  {
    id: 6,
    question: "Do you offer speaking practice with real examiners?",
    answer:
      "Yes! IELTS Wallet provides both AI-powered speaking practice for unlimited sessions and scheduled sessions with certified IELTS examiners for authentic practice. You'll receive detailed feedback on pronunciation, fluency, grammar, and vocabulary to improve your speaking skills effectively.",
  },
];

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

const SemiCircle = ({ color }: { color: string }) => (
  <svg className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-8 -mt-8 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill={color} />
    <circle cx="200" cy="0" r="140" stroke={color} strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const FlowerShape = ({ color }: { color: string }) => (
  <svg className="absolute top-0 right-0 w-36 h-36 opacity-20 -mr-8 -mt-8 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill={color} 
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const cardStyles = [
  {
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    textColor: "text-[#00A3E0] dark:text-blue-400",
    icon: QuestionIcon,
    shape: "flower"
  },
  {
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    textColor: "text-[#9333EA] dark:text-purple-400",
    icon: HelpCircle,
    shape: "semi-circle"
  },
  {
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    textColor: "text-[#2E7D32] dark:text-emerald-400",
    icon: Info,
    shape: "flower"
  },
  {
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    textColor: "text-[#D97706] dark:text-amber-400",
    icon: MessageCircle,
    shape: "semi-circle"
  }
];

const FAQItemComponent: React.FC<{
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}> = ({ item, isOpen, onToggle, index }) => {
  const style = cardStyles[index % cardStyles.length];
  const Icon = style.icon;

  return (
    <motion.div
      layout
      className={cn(
        "relative rounded-[32px] overflow-hidden border-none transition-all duration-300",
        style.bg,
        isOpen ? "shadow-lg scale-[1.01]" : "hover:scale-[1.005]"
      )}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}>
      
      {/* Decorative Background Shape */}
      <div className={style.textColor}>
        {style.shape === "semi-circle" ? (
          <SemiCircle color="currentColor" />
        ) : (
          <FlowerShape color="currentColor" />
        )}
      </div>

      <motion.button
        className="w-full px-8 py-6 text-left flex items-center justify-between group relative z-10"
        onClick={onToggle}>
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center border-4 border-background shadow-sm flex-shrink-0 transition-transform duration-300 group-hover:scale-110",
            style.iconBg
          )}>
            <Icon className="w-6 h-6 text-white stroke-[2.5px]" />
          </div>
          <h3 className="text-xl font-extrabold text-foreground tracking-tight leading-tight">
            {item.question}
          </h3>
        </div>
        
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={cn(
            "flex-shrink-0 w-10 h-10 rounded-full bg-background/50 flex items-center justify-center border-2 border-background transition-colors duration-200",
            isOpen ? style.textColor : "text-muted-foreground"
          )}>
          {isOpen ? (
            <Minus className="w-5 h-5" />
          ) : (
            <Plus className="w-5 h-5" />
          )}
        </motion.div>
      </motion.button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={{
              open: { opacity: 1, height: "auto" },
              collapsed: { opacity: 0, height: 0 },
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}>
            <div className="px-8 pb-8 pt-2 relative z-10">
              <motion.div
                className="h-px w-full bg-foreground/5 mb-6"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              />
              <motion.p
                className="text-muted-foreground font-semibold leading-relaxed text-lg"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, delay: 0.1 }}>
                {item.answer}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const FAQSection: React.FC = () => {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set([1]));

  const toggleItem = (id: number) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <section className="py-24 px-6 md:px-12 bg-background overflow-hidden" id="faq">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-4xl md:text-5xl font-black mb-4 text-foreground leading-tight tracking-tight"
          >
            Frequently Asked Questions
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
            className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto font-medium"
          >
            Everything you need to know about IELTS Wallet. 
            Can&apos;t find the answer you&apos;re looking for? Reach out to our team.
          </motion.p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-6">
          {faqData.map((item, index) => (
            <FAQItemComponent
              key={item.id}
              item={item}
              index={index}
              isOpen={openItems.has(item.id)}
              onToggle={() => toggleItem(item.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;

