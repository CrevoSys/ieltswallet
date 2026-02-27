"use client";
import FeatureCard from "@/components/FeatureCard";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import TestCard from "@/components/TestCard";
import { Award, BookOpen, Target, Users } from "lucide-react";

import Pricing from "@/components/Pricing";
import Testimonials from "@/components/Testimonials";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import Lottie from "lottie-react";
import chatBotLottie from "../../public/chatbot.json";
import { Badge } from "@/components/ui/badge";
import AI_Prompt from "@/components/kokonutui/ai-prompt";
import Image from "next/image";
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
      <Navbar />

      {/* Chatbot */}
      <Sheet>
        <SheetTrigger asChild>
          <div className=" cursor-pointer bg-gradient-primary w-40 h-40 fixed -right-14 -bottom-14 z-40 rounded-full">
            <div className="flex flex-col items-center  animate-collapsible-down p-2 rounded-2xl bottom-0 fixed right-0 z-50">
              <Lottie
                animationData={chatBotLottie}
                loop={true}
                className="h-16"
              />
              <Badge className=" text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                Monica Ai
              </Badge>
            </div>
          </div>
        </SheetTrigger>
        <SheetContent className="w-full sm:max-w-md md:max-w-lg lg:max-w-xl">
          <SheetHeader>
            <div className="flex items-center gap-4 mb-2">
              <Image
                src="/assets/chat-bot.png"
                alt="Chat Bot"
                width={40}
                height={40}
              />
              <div>
                <SheetTitle>Monica AI Assistant</SheetTitle>
                <SheetDescription>
                  Ask anything about IELTS and get instant help!
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>
          <SheetFooter className="w-full p-0 mt-auto">
            <div className="w-full">
              <AI_Prompt />
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <HeroSection />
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
      <Footer />
    </div>
  );
}
