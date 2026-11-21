"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

const faqData = [
  {
    question: "Does IELTS Wallet provide certificates?",
    answer:
      "No. IELTS Wallet is an online practice platform, so we don't issue official certificates. Instead, you get detailed feedback and personalised learning summaries to track your progress and improve effectively.",
  },
  {
    question: "Is IELTS Wallet available offline?",
    answer:
      "Not at the moment. The platform is online-only so we can deliver real-time practice, AI feedback and always up-to-date content.",
  },
  {
    question: "How does IELTS Wallet help improve my band score?",
    answer:
      "Our AI analyses your performance across Listening, Reading, Writing and Speaking, pinpoints your weak areas, and builds a study plan with targeted practice so you can reach your target band.",
  },
  {
    question: "Which IELTS test formats do you support?",
    answer:
      "Both IELTS Academic and General Training. Materials and practice are tailored to each format's requirements and scoring criteria.",
  },
  {
    question: "Can I track my progress over time?",
    answer:
      "Yes. Your dashboard tracks band score trends, time spent per module and learning patterns, with clear charts so you always know where you stand.",
  },
  {
    question: "Do you offer speaking practice with real examiners?",
    answer:
      "Yes. You get unlimited AI-powered speaking practice plus scheduled sessions with certified IELTS examiners, with feedback on pronunciation, fluency, grammar and vocabulary.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-20 md:py-24 px-4 bg-background" id="faq">
      <div className="container mx-auto max-w-6xl grid lg:grid-cols-[2fr_3fr] gap-12 lg:gap-16 items-start">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:sticky lg:top-28"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight leading-[1.05] text-foreground">
            Frequently <br className="hidden sm:inline" />
            Asked <span className="text-gradient-primary">Questions</span>
          </h2>
          <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed max-w-md">
            Everything you need to know about IELTS Wallet, from plans and formats to how we help you hit your target band.
          </p>

          <div className="mt-8 rounded-3xl bg-accent p-6 max-w-md">
            <h3 className="text-lg font-extrabold tracking-tight text-foreground">Still have questions?</h3>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
              Can&apos;t find what you&apos;re looking for? Our team usually replies within a day.
            </p>
            <a
              href="mailto:ieltswalletofficial@gmail.com"
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-cta hover:bg-cta-hover text-white font-bold px-5 h-11 transition-colors shadow-md shadow-cta/20"
            >
              <Mail className="w-4 h-4" />
              Contact us
            </a>
          </div>
        </motion.div>

        <div className="space-y-3">
          {faqData.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            return (
              <motion.div
                key={item.question}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: "easeOut" }}
                className={cn(
                  "rounded-3xl border bg-card transition-[border-color,box-shadow] duration-300",
                  isOpen
                    ? "border-[#3572C6]/30 shadow-xl shadow-[#3572C6]/10"
                    : "border-border hover:border-[#3572C6]/20"
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center gap-4 md:gap-5 px-5 md:px-7 py-5 md:py-6 text-left"
                >
                  <span className="text-sm font-bold text-muted-foreground/60 tabular-nums">0{index + 1}</span>
                  <span className="flex-1 text-base md:text-lg font-extrabold tracking-tight text-foreground">
                    {item.question}
                  </span>
                  <span
                    className={cn(
                      "flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-[background-color,color,transform] duration-300",
                      isOpen ? "bg-cta text-white rotate-45" : "bg-accent text-primary"
                    )}
                  >
                    <Plus className="w-4 h-4 stroke-[2.5px]" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 md:px-7 pb-6 md:pl-[4.25rem] text-sm md:text-[15px] text-muted-foreground leading-relaxed">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
