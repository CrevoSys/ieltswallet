import { toast } from "react-toastify";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { clearProfileCache } from "@/lib/profile-client";
import Image from "next/image";
import { motion } from "motion/react";
import { X, CreditCard, ShieldCheck, Loader2, CheckCircle2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { SemiCircle, FlowerShape } from "../ui/DecorativeShapes";
import gsap from "gsap";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

let stripePromise: ReturnType<typeof loadStripe> | null = null;
const getStripe = () => {
  if (!stripePromise && typeof window !== "undefined" && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
};

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    title: string;
    price: string;
    description: string;
    variant?: string;
  } | null;
}

// Inner form component that uses Stripe hooks
const StripePaymentForm = ({
  plan,
  tranId,
  onSuccess,
}: {
  plan: { title: string; price: string; variant?: string };
  tranId: string;
  onSuccess: () => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.href, // Fallback — won't be used since we handle redirect: "if_required"
        },
        redirect: "if_required",
      });

      if (error) {
        setErrorMessage(error.message || "Payment failed. Please try again.");
        setIsProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        // Confirm on the server to update user plan
        const res = await fetch("/api/payment/stripe/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id,
            tranId,
          }),
        });

        if (res.ok) {
          onSuccess();
        } else {
          setErrorMessage("Payment succeeded but plan activation failed. Please contact support.");
        }
      }
    } catch (err) {
      console.error("Payment error:", err);
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-background/80 rounded-2xl p-6 border border-border/50">
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>

      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4"
        >
          <p className="text-sm font-bold text-red-500">{errorMessage}</p>
        </motion.div>
      )}

      <div className="pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          <span className="text-[10px] uppercase tracking-widest font-black text-muted-foreground">
            Stripe Secure Checkout
          </span>
        </div>
        <Button
          type="submit"
          disabled={!stripe || !elements || isProcessing}
          className="w-full sm:w-auto rounded-2xl px-12 h-14 font-black uppercase tracking-widest shadow-2xl shadow-primary/25 bg-gradient-primary hover:scale-[1.05] active:scale-95 transition-all text-white disabled:opacity-50"
        >
          {isProcessing ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </span>
          ) : (
            `Pay ${plan.price} BDT`
          )}
        </Button>
      </div>
    </form>
  );
};

export const PaymentModal = ({ isOpen, onClose, plan }: PaymentModalProps) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [tranId, setTranId] = useState<string | null>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [isLoading, setIsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<"card" | "mobile">("card");

  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Create payment intent when modal opens
  const createPaymentIntent = useCallback(async () => {
    if (!plan || plan.price === "0") return;

    setIsLoading(true);
    setClientSecret(null);
    setPaymentSuccess(false);

    try {
      const response = await fetch("/api/payment/stripe/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.variant || "premium",
        }),
      });

      const data = await response.json();

      if (response.ok && data.clientSecret) {
        setClientSecret(data.clientSecret);
        setTranId(data.tranId);
      } else {
        console.error("Failed to create payment intent:", data.message);
      }
    } catch (error) {
      console.error("Error creating payment intent:", error);
    } finally {
      setIsLoading(false);
    }
  }, [plan]);

  useEffect(() => {
    if (isOpen && plan) {
      createPaymentIntent();
    }

    if (!isOpen) {
      // Reset state when modal closes
      setClientSecret(null);
      setTranId(null);
      setPaymentSuccess(false);
      setActiveTab("card");
    }
  }, [isOpen, plan, createPaymentIntent]);

  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      gsap.set([overlayRef.current, contentRef.current], { opacity: 0 });
      gsap.set(contentRef.current, { scale: 0.95, y: 20 });

      const tl = gsap.timeline();
      tl.to(overlayRef.current, {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
      }).to(
        contentRef.current,
        { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" },
        "-=0.1"
      );
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handlePaymentSuccess = () => {
    clearProfileCache(); // plan and credits just changed
    setPaymentSuccess(true);
  };

  const handleMobilePayment = async (method: "bkash" | "nagad") => {
    if (!plan) return;
    setIsLoading(true);

    try {
      const endpoint = method === "bkash" 
        ? "/api/payment/mobile-banking/bkash/create" 
        : `/api/payment/mobile-banking/${method}`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.variant || "premium",
        }),
      });

      const data = await response.json();

      if (response.ok && (data.paymentUrl || data.bkashURL)) {
        window.location.href = data.paymentUrl || data.bkashURL;
      } else {
        console.error(`Failed to create ${method} payment:`, data.message);
        toast.error(data.message || `Failed to initiate ${method} payment`);
      }
    } catch (error) {
      console.error(`${method} payment error:`, error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!plan || !isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8 overflow-hidden pointer-events-none">
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-background/60 backdrop-blur-sm transition-opacity duration-500 pointer-events-auto"
        onClick={onClose}
      />

      <div
        ref={contentRef}
        className="relative w-full max-w-5xl bg-card border border-border/50 rounded-[2.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col md:flex-row h-full max-h-[90vh] bg-gradient-card pointer-events-auto z-10"
      >
        <SemiCircle className="absolute top-0 right-0 w-64 h-64 -mr-24 -mt-24 opacity-20" />
        <FlowerShape className="absolute top-1/2 -translate-y-1/2 -left-40 w-80 h-80 opacity-20" />

        {/* Left Sidebar */}
        <div className="w-full md:w-80 bg-muted/30 dark:bg-slate-800/50 p-8 flex flex-col border-r border-border/50 relative z-10 h-full">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h3 className="font-black text-foreground leading-tight tracking-tight">
                Secure Payment
              </h3>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                Stripe & bKash Secured
              </p>
            </div>
          </div>

          <nav className="space-y-4 flex-grow">
            <button
              onClick={() => setActiveTab("card")}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group text-left",
                activeTab === "card"
                  ? "bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]"
                  : "hover:bg-muted text-muted-foreground hover:translate-x-1"
              )}
            >
              <CreditCard
                className={cn(
                  "w-5 h-5 transition-transform duration-300 group-hover:scale-110",
                  activeTab === "card" ? "text-white" : "text-primary"
                )}
              />
              <span className="font-bold text-sm tracking-tight">
                Credit / Debit Card
              </span>
            </button>

            <button
              onClick={() => setActiveTab("mobile")}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group text-left",
                activeTab === "mobile"
                  ? "bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]"
                  : "hover:bg-muted text-muted-foreground hover:translate-x-1"
              )}
            >
              <Smartphone
                className={cn(
                  "w-5 h-5 transition-transform duration-300 group-hover:scale-110",
                  activeTab === "mobile" ? "text-white" : "text-primary"
                )}
              />
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-tight">
                  Mobile Banking
                </span>
                <span className="text-[9px] uppercase tracking-widest font-black opacity-50">
                  bKash / Nagad
                </span>
              </div>
            </button>
          </nav>

          <div className="mt-8 pt-6 border-t border-border/50">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">
                Order Amount
              </span>
              <span className="text-lg font-black text-foreground font-mono">
                {plan.price} BDT
              </span>
            </div>
            <p className="text-[11px] font-bold text-primary/80">
              Plan: {plan.title}
            </p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-8 md:p-12 overflow-y-auto custom-scrollbar relative z-10 bg-background/50 backdrop-blur-sm flex flex-col">
          <button
            onClick={onClose}
            className="absolute top-8 right-8 w-10 h-10 rounded-2xl hover:bg-muted flex items-center justify-center transition-all duration-300 text-muted-foreground z-20"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Success State */}
          {paymentSuccess && (
            <div className="flex-1 flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "backOut" }}
                className="text-center space-y-6 max-w-sm"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    delay: 0.2,
                    type: "spring",
                    stiffness: 200,
                  }}
                  className="w-20 h-20 mx-auto bg-emerald-500/10 rounded-full flex items-center justify-center"
                >
                  <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                </motion.div>
                <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight mb-2">
                    Payment Successful! 🎉
                  </h2>
                  <p className="text-muted-foreground text-sm font-medium">
                    Your{" "}
                    <span className="text-primary font-bold">
                      {plan.title}
                    </span>{" "}
                    has been activated. Enjoy your premium features!
                  </p>
                </div>
                <Button
                  onClick={() => {
                    onClose();
                    window.location.reload();
                  }}
                  className="w-full rounded-2xl h-14 text-lg font-bold bg-gradient-primary hover:opacity-90 text-white shadow-lg shadow-primary/20"
                >
                  Continue
                </Button>
              </motion.div>
            </div>
          )}

          {/* Card Payment State */}
          {!paymentSuccess && activeTab === "card" && (
            <div className="max-w-2xl mx-auto space-y-8 w-full">
              <div>
                <h2 className="text-3xl font-black text-foreground tracking-tight mb-2">
                  Pay with Card
                </h2>
                <p className="text-muted-foreground">
                  Enter your card details below to complete the payment
                  securely.
                </p>
              </div>

              {/* Loading state */}
              {isLoading && (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center space-y-4">
                    <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
                    <p className="text-sm font-bold text-muted-foreground">
                      Preparing secure checkout...
                    </p>
                  </div>
                </div>
              )}

              {/* Stripe Elements Form */}
              {clientSecret && tranId && (
                <Elements
                  stripe={getStripe()}
                  options={{
                    clientSecret,
                    // Stripe renders in an iframe, so it loads the font itself
                    fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap" }],
                    appearance: {
                      theme: "stripe",
                      variables: {
                        colorPrimary: isDark ? "#6A9BD9" : "#234C88",
                        colorBackground: isDark ? "#1e293b" : "#ffffff",
                        colorText: isDark ? "#f8fafc" : "#1a1a2e",
                        colorDanger: "#ef4444",
                        fontFamily: "'Google Sans', sans-serif",
                        borderRadius: "12px",
                        spacingUnit: "4px",
                      },
                      rules: {
                        ".Input": {
                          border: isDark ? "1.5px solid #334155" : "1.5px solid #e2e8f0",
                          backgroundColor: isDark ? "#0f172a" : "#ffffff",
                          boxShadow: "none",
                          padding: "12px 16px",
                          fontSize: "15px",
                        },
                        ".Input:focus": {
                          border: isDark ? "1.5px solid #6A9BD9" : "1.5px solid #234C88",
                          boxShadow: isDark 
                            ? "0 0 0 3px rgba(167, 139, 250, 0.1)" 
                            : "0 0 0 3px rgba(124, 58, 237, 0.1)",
                        },
                        ".Label": {
                          fontWeight: "700",
                          fontSize: "12px",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          marginBottom: "8px",
                          color: isDark ? "#94a3b8" : "#64748b",
                        },
                        ".Tab": {
                          borderRadius: "12px",
                          border: isDark ? "1.5px solid #334155" : "1.5px solid #e2e8f0",
                          backgroundColor: isDark ? "#0f172a" : "#ffffff",
                          padding: "12px 16px",
                        },
                        ".Tab--selected": {
                          border: isDark ? "1.5px solid #6A9BD9" : "1.5px solid #234C88",
                          backgroundColor: isDark 
                            ? "rgba(167, 139, 250, 0.1)" 
                            : "rgba(124, 58, 237, 0.05)",
                        },
                        ".TabLabel": {
                          color: isDark ? "#f8fafc" : "#1a1a2e",
                        },
                        ".TabIcon": {
                          fill: isDark ? "#6A9BD9" : "#234C88",
                        },
                      },
                    },
                  }}
                >
                  <StripePaymentForm
                    plan={plan}
                    tranId={tranId}
                    onSuccess={handlePaymentSuccess}
                  />
                </Elements>
              )}

              {/* Error state \u2014 failed to create intent */}
              {!isLoading && !clientSecret && (
                <div className="text-center py-16 space-y-4">
                  <p className="text-sm font-bold text-muted-foreground">
                    Failed to initialize payment. Please try again.
                  </p>
                  <Button
                    onClick={createPaymentIntent}
                    variant="outline"
                    className="rounded-2xl px-8 h-12 font-bold"
                  >
                    Retry
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Mobile Banking State */}
          {!paymentSuccess && activeTab === "mobile" && (
            <div className="max-w-2xl mx-auto space-y-8 w-full">
              <div className="text-center md:text-left">
                <h2 className="text-3xl font-black text-foreground tracking-tight mb-2">
                  Mobile Banking
                </h2>
                <p className="text-muted-foreground">
                  Select your preferred mobile wallet to complete the purchase.
                </p>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-24">
                  <div className="text-center space-y-4">
                    <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
                    <p className="text-sm font-bold text-muted-foreground">
                      Redirecting to secure gateway...
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                  {/* bKash */}
                  <button
                    onClick={() => handleMobilePayment("bkash")}
                    className="group relative flex flex-col items-center justify-center p-8 rounded-[2.5rem] bg-[#E2136E]/5 border-2 border-[#E2136E]/10 hover:border-[#E2136E]/40 hover:bg-[#E2136E]/10 transition-all duration-500 hover:-translate-y-1"
                  >
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-4 shadow-xl shadow-[#E2136E]/10 group-hover:scale-110 transition-transform duration-500 rotate-3 group-hover:rotate-0 overflow-hidden p-3 relative">
                      <Image 
                        src="/assets/payments/bkash.svg" 
                        alt="bKash" 
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <span className="font-black text-xl text-[#E2136E] tracking-tight">bKash</span>
                    <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-[#E2136E] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>

                  {/* Nagad */}
                  <button
                    onClick={() => handleMobilePayment("nagad")}
                    className="group relative flex flex-col items-center justify-center p-8 rounded-[2.5rem] bg-[#F7941E]/5 border-2 border-[#F7941E]/10 hover:border-[#F7941E]/40 hover:bg-[#F7941E]/10 transition-all duration-500 hover:-translate-y-1"
                  >
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-4 shadow-xl shadow-[#F7941E]/10 group-hover:scale-110 transition-transform duration-500 -rotate-3 group-hover:rotate-0 overflow-hidden p-3 relative">
                      <Image 
                        src="/assets/payments/nagad.svg" 
                        alt="Nagad" 
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <span className="font-black text-xl text-[#F7941E] tracking-tight">Nagad</span>
                    <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-[#F7941E] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </div>
              )}

              <div className="pt-8 border-t border-border/50">
                <p className="text-[10px] text-center text-muted-foreground uppercase font-black tracking-[0.2em]">
                  Secure & Encrypted Transactions
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
