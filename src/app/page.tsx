import { Suspense } from "react";
import FeatureCard from "@/components/FeatureCard";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import { StatsSection } from "@/components/StatsCard";
import TestCard from "@/components/TestCard";

import Pricing from "@/components/Pricing";
import Testimonials from "@/components/Testimonials";
import LazyMonicaChat from "@/components/LazyMonicaChat";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";

// Server component: the page shell renders as HTML; only the interactive sections ship JS.
export default function Home() {
  return (
    <div className=" min-h-screen relative bg-background">
      <Suspense fallback={<div className="h-16 bg-background border-b border-border" />}>
        <Navbar />
      </Suspense>

      <main id="main-content">
        <HeroSection />
        <LazyMonicaChat />
        <StatsSection />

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
