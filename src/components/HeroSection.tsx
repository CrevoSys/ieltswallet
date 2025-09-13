import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Users, Award, ArrowDownToDotIcon } from "lucide-react";
import Image from "next/image";

const HeroSection = () => {
  return (
    <div>
      <section className="relative min-h-screen container mx-auto grid md:grid-cols-2 gap-4 items-center justify-center px-4 mt-5 md:mt-0">
        <div className="text-left">
          {/* Hero Badge */}
          <div className="flex items-center justify-center md:justify-start">
            <Badge className="mb-4 bg-gradient-primary text-white border-0 px-6 py-2 text-sm font-medium rounded-full shadow-md">
              🚀 Ultimate IELTS Preparation Platform
            </Badge>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-gradient-primary text-transparent bg-clip-text leading-tight text-center md:text-left">
            Master IELTS with
            <span className="block">AI-Powered Learning</span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm text-center md:text-left md:text-xl text-muted-foreground mb-5 max-w-4xl mx-auto leading-relaxed">
            Experience realistic mock tests, get instant AI feedback on your
            writing and speaking, and achieve your target band score with
            personalized study plans.
          </p>

          {/* Stats Row */}
          <div className="flex flex-wrap md:justify-start justify-center gap-8 mb-7">
            <div className="flex items-center gap-2 text-[#4361EE]">
              <Users className="h-5 w-5 text-[#4361EE]" />
              <span className="font-semibold">
                25,000+ <span className="hidden md:inline">Students</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#4361EE]">
              <Star className="h-5 w-5 text-[#F9A826] fill-current" />
              <span className="font-semibold">
                4.9/5 <span className="hidden md:inline">Rating</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#4361EE]">
              <Award className="h-5 w-5 text-[#4CC9F0]" />
              <span className="font-semibold">
                94% <span className="hidden md:inline">Success Rate</span>
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex sm:flex-row gap-6 md:justify-start` items-center">
            <Button
              size="lg"
              className="bg-gradient-primary cursor-pointer hover:bg-gradient-primary-hover hover:scale-105 text-white md:text-lg px-5 py-4 h-auto rounded-xl shadow-lg transition-all">
              Start Free Practice
              <ArrowDownToDotIcon className="ml-2 h-8 w-8 -rotate-90" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="border-2 border-[#4361EE] text-[#4361EE] hover:bg-[#4361EE] hover:text-white md:text-lg px-5 py-4 h-auto rounded-xl">
              Take Mock Test
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="mt-16 hidden md:block">
            <p className="text-sm text-[#6B7280] mb-6">
              Trusted by students from top universities
            </p>
            <div className="flex flex-wrap justify-left items-center gap-8 opacity-70">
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
        <div>
          <Image
            className=" w-full h-full object-fill"
            src="/assets/airobothero.png"
            alt="Hero"
            width={800}
            height={500}
          />
        </div>
      </section>
    </div>
  );
};

export default HeroSection;
