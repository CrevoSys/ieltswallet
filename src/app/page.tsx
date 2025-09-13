"use client";
import FeatureCard from "@/components/FeatureCard";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import TestCard from "@/components/TestCard";
import { Award, BookOpen, Target, Users } from "lucide-react";

export default function Home() {
  const stats = [
    { label: "Practice Tests", value: "500+", icon: BookOpen },
    { label: "Success Rate", value: "94%", icon: Target },
    { label: "Band Improvement", value: "1.5", icon: Award },
    { label: "Active Students", value: "25k+", icon: Users },
  ];

  return (
    <div className=" min-h-screen ">
      <Navbar />
      <HeroSection />
      {/* Stats Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <StatsCard key={index} {...stat} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      <FeatureCard />
      <TestCard />
    </div>
  );
}
