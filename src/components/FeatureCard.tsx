import { Clock, MessageCircle, Mic, PenTool } from "lucide-react";
import React from "react";
import { Card, CardContent } from "./ui/card";
import { cn } from "@/lib/utils";

export default function FeatureCard() {
  const features = [
    {
      icon: Clock,
      title: "Timed Mock Tests",
      description:
        "Experience real IELTS conditions with auto-submission and precise timing",
      color: "bg-blue-100",
      iconColor: "text-blue-500",
    },
    {
      icon: PenTool,
      title: "AI Writing Review",
      description:
        "Get instant feedback on grammar, vocabulary, and band score predictions",
      color: "bg-purple-100",
      iconColor: "text-purple-500",
    },
    {
      icon: Mic,
      title: "Accent Matcher",
      description: "Practice pronunciation with AI-powered accent comparison",
      color: "bg-green-100",
      iconColor: "text-green-500",
    },
    {
      icon: MessageCircle,
      title: "AI Study Assistant",
      description: "24/7 chatbot for vocabulary, grammar, and study strategies",
      color: "bg-orange-100",
      iconColor: "text-orange-500",
    },
  ];

  return (
    <section className="md:py-16 px-4">
      <div>
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="md:text-4xl text-3xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
            Comprehensive IELTS Preparation
          </h2>
          <p className="md:text-xl text-md text-muted-foreground max-w-3xl mx-auto">
            Master all four IELTS skills with our AI-powered platform. Get
            personalized feedback, practice with real test conditions, and track
            your progress to achieve your target band score.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="border bg-white shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="flex flex-col items-center text-center p-6">
                <div
                  className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center mb-6",
                    feature.color
                  )}>
                  <feature.icon className={cn("h-8 w-8", feature.iconColor)} />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
