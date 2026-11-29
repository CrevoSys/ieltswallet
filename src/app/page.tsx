import { Suspense } from "react";
import FeatureCard from "@/components/landing/FeatureCard";
import HeroSection from "@/components/landing/HeroSection";
import Navbar from "@/components/layout/Navbar";
import { StatsSection } from "@/components/landing/StatsCard";

import Pricing from "@/components/landing/Pricing";
import Testimonials from "@/components/landing/Testimonials";
import LazyMonicaChat from "@/components/chat/LazyMonicaChat";
import FAQSection from "@/components/landing/FAQSection";
import Footer from "@/components/layout/Footer";

// Server component: the page shell renders as HTML; only the interactive sections ship JS.
export default function Home() {
  return (
    <div className=" min-h-screen relative bg-background">
      <Suspense fallback={<div className="h-20" />}>
        <Navbar />
      </Suspense>

      <main id="main-content">
        <HeroSection />
        <LazyMonicaChat />
        <StatsSection />

        <FeatureCard />
        <Pricing />
        <Testimonials />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
}
