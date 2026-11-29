"use client";

import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Pricing from "@/components/landing/Pricing";
import { motion } from "motion/react";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";

export default function PricingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      
      {/* Background Decorative Elements */}
      <SemiCircle className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 text-primary" />
      <FlowerShape className="absolute bottom-0 left-0 w-[45rem] h-[45rem] opacity-[0.05] -ml-40 -mb-40 text-primary" />

      <main className="pt-20 pb-12 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none mb-6">
                Premium <span className="text-gradient-primary">Access</span>
              </h1>
              <p className="text-muted-foreground text-xl md:text-2xl font-medium max-w-2xl mx-auto leading-relaxed">
                Choose the perfect plan for your IELTS success. Get full access to practice materials and AI-powered feedback.
              </p>
            </motion.div>
          </div>
          
          <Pricing />
        </div>
      </main>

      <Footer />
    </div>
  );
}
