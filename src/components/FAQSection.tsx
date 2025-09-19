import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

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

const FAQItem: React.FC<{
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
}> = ({ item, isOpen, onToggle }) => {
  return (
    <motion.div
      layout
      className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: item.id * 0.1 }}>
      <motion.button
        className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 group"
        onClick={onToggle}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}>
        <h3 className="text-lg font-semibold text-gray-900 pr-4 group-hover:text-blue-600 transition-colors duration-200">
          {item.question}
        </h3>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="flex-shrink-0">
          {isOpen ? (
            <Minus className="w-5 h-5 text-blue-600" />
          ) : (
            <Plus className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors duration-200" />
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
            <div className="px-6 pb-5 pt-1">
              <motion.p
                className="text-gray-600 leading-relaxed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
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
  const [openItems, setOpenItems] = useState<Set<number>>(new Set([1])); // First item open by default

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
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}>
          <motion.h2
            className="text-4xl md:text-4xl font-bold text-gray-900 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}>
            Frequently Asked
            <span className="block bg-gradient-primary bg-clip-text text-transparent">
              Questions
            </span>
          </motion.h2>
          <motion.p
            className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}>
            Everything you need to know about IELTS Wallet.
          </motion.p>
        </motion.div>

        {/* FAQ Items */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}>
          {faqData.map((item) => (
            <FAQItem
              key={item.id}
              item={item}
              isOpen={openItems.has(item.id)}
              onToggle={() => toggleItem(item.id)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FAQSection;
