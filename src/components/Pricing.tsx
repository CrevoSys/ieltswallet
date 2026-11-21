"use client";

import { useState, useEffect } from "react";
import { 
  BookOpen, 
  Library, 
  Star,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { SemiCircle, FlowerShape } from "./ui/DecorativeShapes";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { getProfile } from "@/lib/profile-client";

const PaymentModal = dynamic(
  () => import("./modals/PaymentModal").then((mod) => mod.PaymentModal),
  { ssr: false }
);

const WavyArrow = () => (
  <svg width="140" height="30" viewBox="0 0 140 30" fill="none" className="mb-8 opacity-90 mx-auto text-primary">
    <path 
      d="M5 25C20 25 25 5 45 5C65 5 70 25 90 25C110 25 115 5 130 5C135 5 137 10 138 15M138 15L132 12M138 15L134 22" 
      stroke="currentColor" 
      strokeWidth="3.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);


// Soft blurred puffs along the card bottom; pointer-events-none so buttons stay clickable.
const Clouds = () => (
  <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40">
    <div className="absolute -bottom-10 -left-10 w-48 h-32 rounded-full bg-white/80 dark:bg-white/5 blur-2xl" />
    <div className="absolute -bottom-14 left-1/3 w-56 h-36 rounded-full bg-white/70 dark:bg-white/5 blur-2xl" />
    <div className="absolute -bottom-10 -right-10 w-48 h-32 rounded-full bg-white/80 dark:bg-white/5 blur-2xl" />
  </div>
);

const pricingPlans = [
  {
    title: "Free Access",
    badge: "Books 1-5",
    price: "0",
    description: "Start your preparation with the first 5 Cambridge books",
    features: [
      "5 complete practice tests /month",
      "5 Credits for AI evaluation",
      "Standard timer functionality"
    ],
    buttonText: "Upgrade",
    variant: "free",
    bg: "bg-[#F1F6FC] dark:bg-blue-950/30",
    iconBg: "bg-[#9DBFE8] dark:bg-blue-400",
    icon: BookOpen,
    shape: "flower",
    textColor: "text-[#3572C6] dark:text-blue-400",
    planType: "Free"
  },
  {
    title: "Premium Access",
    badge: "Individual",
    price: "199",
    description: "Complete access to all Cambridge materials for individuals",
    features: [
      "20 complete practice tests/month",
      "50 Credits for AI evaluation",
      "Progress tracking dashboard",
      "Priority AI feedback",
      "Full material access"
    ],
    buttonText: "Upgrade to Premium",
    variant: "premium",
    bg: "bg-[#F1F6FC] dark:bg-blue-950/30",
    iconBg: "bg-[#9DBFE8] dark:bg-blue-400",
    icon: Library,
    shape: "semi-circle",
    textColor: "text-[#234C88] dark:text-blue-400",
    planType: "Premium"
  },
  {
    title: "Institute Plan",
    badge: "Institute",
    price: "999",
    description: "Multi-user access for coaching centers and institutes",
    features: [
      "Unlimited student accounts",
      "White-label reports",
      "Bulk credit management",
      "Institution dashboard"
    ],
    buttonText: "Get Started",
    variant: "institute",
    bg: "bg-[#F1F6FC] dark:bg-blue-950/30",
    iconBg: "bg-[#9DBFE8] dark:bg-blue-400",
    icon: Star,
    shape: "flower",
    textColor: "text-[#3572C6] dark:text-blue-400",
    planType: "Institute"
  }
];

const Pricing = () => {
  const { data: session, status } = useSession();
  const isLoadingSession = status === "loading";
  const [dbUser, setDbUser] = useState<{ plan?: string; credits?: number } | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<typeof pricingPlans[0] | null>(null);
  
  const email = session?.user?.email;
  useEffect(() => {
    if (!email) return;
    let active = true;
    getProfile(email).then((data) => {
      if (active && data) setDbUser(data);
    });
    return () => {
      active = false;
    };
  }, [email]);

  const currentPlan = dbUser?.plan || session?.user?.plan || "Free";


  const handleUpgrade = (plan: typeof pricingPlans[0]) => {
    if (plan.price === "0" || plan.planType.toLowerCase() === currentPlan.toLowerCase()) return;
    setSelectedPlan(plan);
    setIsPaymentModalOpen(true);
  };

  return (
    <section className="py-16 px-6 md:px-12 bg-background bg-gradient-card overflow-hidden" id="pricing">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-4xl md:text-5xl font-black mb-4 text-foreground leading-tight tracking-tight"
          >
            Flexible Pricing Plans
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3, ease: "circOut" }}
          >
            <WavyArrow />
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto font-medium"
          >
            Choose the plan that suits your IELTS preparation needs. 
            All plans include access to authentic practice materials.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pricingPlans.map((plan, index) => {
            const isCurrent = plan.planType.toLowerCase() === currentPlan.toLowerCase();
            const isPremium = currentPlan.toLowerCase() === "premium";
            const isFreePlan = plan.planType.toLowerCase() === "free";
            return (
              <motion.div
                key={index}
                className={cn(plan.variant === "premium" ? "relative z-10 md:scale-105" : "md:scale-95")}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className={cn(
                  "relative h-full rounded-[48px] border-none shadow-none p-8 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:scale-[1.02] transform-gpu",
                  plan.bg,
                  plan.variant === "premium" && "shadow-glow ring-1 ring-primary/20",
                  isCurrent && "ring-2 ring-primary"
                )}>
                  <Clouds />
                  {/* Decorative Background Shape */}
                  <div className={plan.textColor}>
                    {plan.shape === "semi-circle" ? (
                      <SemiCircle className="absolute top-0 right-0 w-44 h-44 opacity-20 -mr-16 -mt-16" />
                    ) : (
                      <FlowerShape className="absolute top-0 right-0 w-48 h-48 opacity-20 -mr-16 -mt-16" />
                    )}
                  </div>

                  <div className="flex justify-between items-start relative z-10 mb-6">
                    <div className={cn(
                      "w-16 h-16 rounded-full flex items-center justify-center border-4 border-background shadow-sm",
                      plan.iconBg
                    )}>
                      <plan.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-bold px-4 py-1.5 rounded-full border-2 bg-background/50",
                        plan.variant === "premium" 
                          ? "border-primary/50 text-primary" 
                          : "border-border text-foreground/80"
                      )}>
                      {plan.badge}
                    </Badge>
                  </div>

                  <div className="relative z-10 flex-grow">
                    {plan.variant === "premium" && (
                      <span className="inline-flex items-center gap-1 mb-2 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
                        <Sparkles className="w-3 h-3" />
                        Most popular
                      </span>
                    )}
                    <h3 className="text-2xl font-extrabold mb-1 text-foreground tracking-tight">
                      {plan.title}
                    </h3>
                    <div className="flex items-baseline gap-1 mb-3">
                      <span className="text-3xl font-black text-foreground">{plan.price}</span>
                      <span className="text-sm font-bold text-muted-foreground">{plan.price === "0" ? "BDT" : "Tk/Month"}</span>
                    </div>
                    <p className="text-sm text-muted-foreground font-semibold mb-6 leading-relaxed">
                      {plan.description}
                    </p>
                    
                    <ul className="space-y-3">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-muted-foreground font-semibold text-sm">
                          <CheckCircle2 className={cn("w-4 h-4", plan.textColor)} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 relative z-10">
                    {isCurrent ? (
                      <Button variant="outline" className="w-full rounded-2xl h-14 text-lg font-bold border-2 bg-background border-primary text-primary cursor-default hover:bg-background">
                        Current Package
                      </Button>
                    ) : (plan.planType === "Free" && currentPlan.toLowerCase() !== "free") ? (
                      <Button 
                        disabled 
                        variant="outline" 
                        className="w-full rounded-2xl h-14 text-lg font-bold border-2 bg-background/10 border-foreground/5 text-muted-foreground cursor-not-allowed opacity-50"
                      >
                        Plan Restricted
                      </Button>
                    ) : plan.variant === "premium" ? (
                      <Button 
                        onClick={() => handleUpgrade(plan)}
                        disabled={isLoadingSession}
                        aria-label={`${plan.buttonText} - ${plan.title} plan`}
                        className="w-full rounded-2xl h-14 text-lg font-bold bg-cta hover:bg-cta-hover text-white transition-all transform active:scale-[0.98] shadow-lg shadow-cta/20 disabled:opacity-50"
                      >
                        {isLoadingSession ? "Loading..." : plan.buttonText}
                      </Button>
                    ) : (
                      <Button 
                        onClick={() => handleUpgrade(plan)}
                        disabled={isPremium && isFreePlan}
                        aria-label={`${plan.buttonText} - ${plan.title} plan`}
                        variant="outline" className={cn(
                          "w-full rounded-2xl h-14 text-lg font-bold border-2 bg-background/20 border-foreground/5 text-foreground transition-all",
                          isPremium && isFreePlan ? "opacity-50 cursor-not-allowed" : "hover:bg-background/40"
                        )}>
                        {isPremium && isFreePlan ? "Free Plan" : plan.buttonText}
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {isPaymentModalOpen && (
        <PaymentModal 
          isOpen={isPaymentModalOpen} 
          onClose={() => setIsPaymentModalOpen(false)}
          plan={selectedPlan}
        />
      )}
    </section>
  );
};

export default Pricing;
