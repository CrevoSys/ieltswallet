import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Star, Users, Award } from "lucide-react";

const HeroSection = () => {
  return (
    <div>
      <section className="relative min-h-screen flex items-center justify-center px-4">
        <div className="max-w-6xl mx-auto text-center">
          {/* Hero Badge */}
          <div>
            <Badge className="mb-6 gradient-blue-purple text-white border-0 px-6 py-2 text-sm font-medium rounded-full shadow-md">
              🚀 Ultimate IELTS Preparation Platform
            </Badge>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-8 gradient-blue-purple text-transparent bg-clip-text leading-tight">
            Master IELTS with
            <span className="block">AI-Powered Learning</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto leading-relaxed">
            Experience realistic mock tests, get instant AI feedback on your
            writing and speaking, and achieve your target band score with
            personalized study plans.
          </p>

          {/* Stats Row */}
          <div className="flex flex-wrap justify-center gap-8 mb-12">
            <div className="flex items-center gap-2 text-[#4361EE]">
              <Users className="h-5 w-5 text-[#4361EE]" />
              <span className="font-semibold">25,000+ Students</span>
            </div>
            <div className="flex items-center gap-2 text-[#4361EE]">
              <Star className="h-5 w-5 text-[#F9A826] fill-current" />
              <span className="font-semibold">4.9/5 Rating</span>
            </div>
            <div className="flex items-center gap-2 text-[#4361EE]">
              <Award className="h-5 w-5 text-[#4CC9F0]" />
              <span className="font-semibold">94% Success Rate</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button
              size="lg"
              className="gradient-blue-purple hover:bg-[#3651d4] text-white text-lg px-10 py-6 h-auto rounded-xl shadow-lg">
              Start Free Practice
              <Play className="ml-2 h-5 w-5" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="border-2 border-[#4361EE] text-[#4361EE] hover:bg-[#4361EE] hover:text-white text-lg px-10 py-6 h-auto rounded-xl">
              Take Mock Test
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="mt-16">
            <p className="text-sm text-[#6B7280] mb-6">
              Trusted by students from top universities
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
              {["Cambridge", "Oxford", "Harvard", "MIT", "Stanford"].map(
                (university) => (
                  <div
                    key={university}
                    className="text-lg font-semibold tracking-wider text-[#6B7280]">
                    {university}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroSection;
