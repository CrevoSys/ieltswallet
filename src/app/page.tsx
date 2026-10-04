"use client";
import { Suspense } from "react";
import FeatureCard from "@/components/FeatureCard";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import TestCard from "@/components/TestCard";
import { Award, BookOpen, Target, Users } from "lucide-react";

import Pricing from "@/components/Pricing";
import Testimonials from "@/components/Testimonials";
import MonicaChat from "@/components/MonicaChat";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";

export default function Home() {
  const stats = [
    { label: "Practice Tests", value: "500+", icon: BookOpen },
    { label: "Success Rate", value: "94%", icon: Target },
    { label: "Band Improvement", value: "1.5", icon: Award },
    { label: "Active Students", value: "25k+", icon: Users },
  ];

  return (
    <div className=" min-h-screen relative bg-background">
      <Suspense fallback={<div className="h-16 bg-background border-b border-border" />}>
        <Navbar />
      </Suspense>

      <main id="main-content">
        <HeroSection />
        <MonicaChat />
        {/* Stats Section */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <StatsCard key={index} {...stat} delay={index * 0.1} index={index} />
              ))}
            </div>
          </div>
        </section>

        <FeatureCard />
        <TestCard />
        <Pricing />
        <Testimonials />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
}
