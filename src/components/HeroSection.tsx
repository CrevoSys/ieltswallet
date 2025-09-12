import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Star, Users, Award } from "lucide-react";

const HeroSection = () => {
  return (
    <div className="bg-zinc-700">
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
        {/* Grid Gradient Background */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="w-full h-full grid grid-cols-12 grid-rows-6">
            {/* Gradient cells */}
            {[...Array(72)].map((_, i) => {
              // Calculate col/row for gradient placement
              const col = i % 12;
              const row = Math.floor(i / 12);
              // Alternate gradients for visual interest
              const gradient =
                (col + row) % 3 === 0
                  ? "bg-gradient-to-br from-primary/30 via-pink-500/10 to-transparent"
                  : (col + row) % 3 === 1
                  ? "bg-gradient-to-tr from-blue-500/20 via-primary/10 to-transparent"
                  : "bg-gradient-to-tl from-yellow-400/10 via-primary/10 to-transparent";
              return (
                <div
                  key={i}
                  className={`w-full h-full ${gradient} opacity-30 rounded-2xl border border-white/5`}
                  style={{
                    filter: "blur(8px)",
                    transition: "opacity 0.5s",
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          {/* Hero Badge */}
          <div className="animate-fade-in">
            <Badge className="mb-6 bg-gradient-primary text-white border-0 px-6 py-2 text-sm font-medium shadow-glow">
              🚀 #1 IELTS Preparation Platform
            </Badge>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-8 animate-slide-up bg-gradient-primary bg-clip-text text-transparent leading-tight">
            Master IELTS with
            <span className="block">AI-Powered Learning</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto animate-fade-in leading-relaxed">
            Experience realistic mock tests, get instant AI feedback on your
            writing and speaking, and achieve your target band score with
            personalized study plans.
          </p>

          {/* Stats Row */}
          <div className="flex flex-wrap justify-center gap-8 mb-12 animate-fade-in">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-5 w-5 text-primary" />
              <span className="font-semibold">25,000+ Students</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Star className="h-5 w-5 text-warning fill-current" />
              <span className="font-semibold">4.9/5 Rating</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Award className="h-5 w-5 text-success" />
              <span className="font-semibold">94% Success Rate</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center animate-slide-up">
            <Button
              size="lg"
              className="bg-gradient-primary hover:opacity-90 shadow-glow text-lg px-8 py-6 h-auto">
              Start Free Practice
              <Play className="ml-2 h-5 w-5" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="border-2 border-primary text-primary hover:bg-primary hover:text-white text-lg px-8 py-6 h-auto">
              Take Mock Test
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="mt-16 animate-fade-in">
            <p className="text-sm text-muted-foreground mb-6">
              Trusted by students from top universities
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
              {["Cambridge", "Oxford", "Harvard", "MIT", "Stanford"].map(
                (university, index) => (
                  <div
                    key={university}
                    className="text-lg font-semibold tracking-wider"
                    style={{ animationDelay: `${index * 0.1}s` }}>
                    {university}
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-primary rounded-full flex justify-center">
            <div className="w-1 h-3 bg-primary rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroSection;
