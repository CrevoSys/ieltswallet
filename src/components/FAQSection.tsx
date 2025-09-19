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
    question: "How does your service work?",
    answer:
      "Our service is designed to be intuitive and user-friendly. Simply sign up, choose your plan, and start using our powerful features immediately. We provide comprehensive onboarding and 24/7 support to ensure you get the most out of our platform.",
  },
  {
    id: 2,
    question: "What makes you different from competitors?",
    answer:
      "We focus on three key differentiators: unmatched performance with 99.9% uptime, industry-leading security with end-to-end encryption, and personalized customer support with dedicated account managers for all plans.",
  },
  {
    id: 3,
    question: "How secure is my data?",
    answer:
      "Security is our top priority. We use bank-level encryption, regular security audits, compliance with SOC 2 Type II standards, and provide granular access controls. Your data is stored in secure, geographically distributed data centers with automatic backups.",
  },
  {
    id: 4,
    question: "Can I cancel or change my plan anytime?",
    answer:
      "Absolutely! You can upgrade, downgrade, or cancel your plan at any time with no hidden fees or long-term contracts. Changes take effect immediately, and we provide prorated billing for upgrades and credits for downgrades.",
  },
  {
    id: 5,
    question: "Do you offer integrations with other tools?",
    answer:
      "Yes, we offer 200+ integrations with popular tools like Slack, Salesforce, Google Workspace, Microsoft 365, and many more. We also provide a robust API and webhooks for custom integrations tailored to your specific workflow needs.",
  },
  {
    id: 6,
    question: "What kind of support do you provide?",
    answer:
      "We offer multiple support channels including live chat, email, phone support, and an extensive knowledge base. Our response times are under 2 hours for all plans, with priority support and dedicated account managers for enterprise customers.",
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
