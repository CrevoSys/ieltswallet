"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Users,
  Bot,
  Sparkles,
  CheckCircle2,
  Zap
} from "lucide-react";

export default function SpeakingPracticeHubPage() {
  const router = useRouter();
  const [targetBandFilter, setTargetBandFilter] = useState("7.0+");
  const [selectedTopicIndex, setSelectedTopicIndex] = useState(0);

  const handleLaunchRealtime = () => {
    router.push(`/speaking-practice/realtime?targetBand=${encodeURIComponent(targetBandFilter)}&topic=${selectedTopicIndex}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-10 max-w-7xl flex flex-col justify-center">
        
        {/* MODE SELECTOR LANDING SCREEN */}
        <div className="space-y-10 py-4 max-w-5xl mx-auto w-full">
          {/* Header Title */}
          <div className="text-center space-y-4">
            <Badge className="bg-primary/10 text-primary border border-primary/20 px-4 py-1.5 text-xs font-bold rounded-full inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary animate-spin" />
              <span>AI & Peer-to-Peer Speaking Platform</span>
            </Badge>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-tight">
              IELTS Speaking <span className="text-transparent bg-clip-text bg-gradient-primary">Practice Hub</span>
            </h1>

            <p className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-medium">
              Elevate your fluency, vocabulary, and pronunciation. Practice 1-on-1 with certified AI Examiners or connect live with candidate peers worldwide.
            </p>
          </div>

          {/* Mode Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 pt-4">
            
            {/* Card 1: Start with AI Agent */}
            <motion.div
              whileHover={{ y: -6, scale: 1.01 }}
              className="relative rounded-[32px] p-6 sm:p-8 bg-card border-2 border-border hover:border-primary/50 shadow-xl transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-all" />

              <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary/25">
                    <Bot className="w-7 h-7 text-white" />
                  </div>
                  <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-3 py-1 font-bold text-xs rounded-full">
                    Powered by Vapi Web SDK
                  </Badge>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                    Start with AI Examiner
                  </h3>
                  <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-2 leading-relaxed">
                    Experience a full official IELTS speaking exam with Dr. Elizabeth Vance, powered by Vapi Web SDK. Speak naturally in real-time and get comprehensive Band 9 scoring feedback.
                  </p>
                </div>

                <div className="space-y-2 pt-2 text-xs font-semibold text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Real-time Voice Conversation with Vapi AI Examiner</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Complete Official Part 1, Part 2 & Part 3 Exam Progression</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Instant Fluency, Grammar & Vocab Band Breakdown</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 relative z-10">
                <Link href="/speaking-practice/agent">
                  <Button
                    className="w-full bg-gradient-primary hover:bg-gradient-primary-hover text-white font-extrabold text-sm uppercase tracking-wider h-14 rounded-2xl shadow-xl shadow-primary/25 transition-all group-hover:scale-[1.02]"
                  >
                    <span>Start with AI Agent</span>
                    <Bot className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Card 2: Realtime Candidate Matching (Omegle Style) */}
            <motion.div
              whileHover={{ y: -6, scale: 1.01 }}
              className="relative rounded-[32px] p-6 sm:p-8 bg-card border-2 border-border hover:border-emerald-500/50 shadow-xl transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-emerald-500/20 transition-all" />

              <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                    <Users className="w-7 h-7 text-white" />
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-3 py-1 font-bold text-xs rounded-full flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                    <span>Omegle Matcher</span>
                  </Badge>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                    Realtime Matching
                  </h3>
                  <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-2 leading-relaxed">
                    Connect live with real IELTS test takers worldwide in an Omegle-style video/audio environment. Practice random topics, exchange feedback & hit Next anytime!
                  </p>
                </div>

                {/* Filter Selectors */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Target Band</label>
                    <select
                      value={targetBandFilter}
                      onChange={(e) => setTargetBandFilter(e.target.value)}
                      className="w-full bg-muted text-foreground font-bold text-xs rounded-xl px-3 py-2 border border-border focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="6.5+">Band 6.5+</option>
                      <option value="7.0+">Band 7.0+</option>
                      <option value="7.5+">Band 7.5+</option>
                      <option value="8.0+">Band 8.0+</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Exam Topic</label>
                    <select
                      value={selectedTopicIndex}
                      onChange={(e) => setSelectedTopicIndex(Number(e.target.value))}
                      className="w-full bg-muted text-foreground font-bold text-xs rounded-xl px-3 py-2 border border-border focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value={0}>Memorable Journey</option>
                      <option value={1}>Academic Influence</option>
                      <option value={2}>Modern Technology</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-8 relative z-10">
                <Button
                  onClick={handleLaunchRealtime}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-sm uppercase tracking-wider h-14 rounded-2xl shadow-xl shadow-emerald-500/25 transition-all group-hover:scale-[1.02]"
                >
                  <span>Launch Realtime Match</span>
                  <Zap className="w-4 h-4 ml-2 fill-current" />
                </Button>
              </div>
            </motion.div>

          </div>
        </div>

      </main>
    </div>
  );
}
