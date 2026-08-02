"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  SkipForward,
  Play,
  Square,
  Users,
  Bot,
  Sparkles,
  MessageSquare,
  Send,
  Volume2,
  VolumeX,
  Globe,
  Award,
  Clock,
  ArrowLeft,
  CheckCircle2,
  PhoneOff,
  ShieldCheck,
  Flame,
  Star,
  ThumbsUp,
  RotateCcw,
  RefreshCw,
  Zap,
  User,
  Sparkle
} from "lucide-react";

// Types
type PageMode = "select" | "agent" | "omegle";
type MatchStatus = "idle" | "searching" | "connected";

interface ChatMessage {
  id: string;
  sender: "you" | "partner" | "system";
  text: string;
  timestamp: string;
}

const IELTS_CUE_CARDS = [
  {
    part: "Part 2 Cue Card",
    title: "Describe a memorable journey you took by public transport",
    prompts: [
      "When and where you went",
      "What mean of transport you used",
      "Who you traveled with",
      "And explain why this journey was so memorable to you"
    ]
  },
  {
    part: "Part 2 Cue Card",
    title: "Describe a person who has influenced your academic or career path",
    prompts: [
      "Who this person is",
      "How long you have known them",
      "What qualities they possess",
      "And explain how they helped shape your future goals"
    ]
  },
  {
    part: "Part 2 Cue Card",
    title: "Describe a modern technology product you find extremely useful",
    prompts: [
      "What the technology is",
      "How often you use it",
      "What features make it special",
      "And explain how it makes your daily life easier"
    ]
  }
];

const CANDIDATE_PROFILES = [
  { name: "Sarah Jenkins", country: "United Kingdom 🇬🇧", targetBand: "7.5", avatarBg: "bg-purple-600" },
  { name: "Alex Chen", country: "Canada 🇨🇦", targetBand: "8.0", avatarBg: "bg-blue-600" },
  { name: "Maria Garcia", country: "Spain 🇪🇸", targetBand: "7.0", avatarBg: "bg-emerald-600" },
  { name: "Kenji Sato", country: "Japan 🇯🇵", targetBand: "7.5", avatarBg: "bg-indigo-600" }
];

export default function SpeakingPracticePage() {
  const router = useRouter();
  const [activeMode, setActiveMode] = useState<PageMode>("select");

  // Omegle Matching States
  const [matchStatus, setMatchStatus] = useState<MatchStatus>("idle");
  const [searchSeconds, setSearchSeconds] = useState(0);
  const [currentCandidateIndex, setCurrentCandidateIndex] = useState(0);
  const [targetBandFilter, setTargetBandFilter] = useState("7.0+");
  const [selectedTopicIndex, setSelectedTopicIndex] = useState(0);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [prepTimer, setPrepTimer] = useState(60);
  const [isPrepTimerRunning, setIsPrepTimerRunning] = useState(false);

  // Video stream state
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");

  // AI Agent States
  const [agentStep, setAgentStep] = useState<"intro" | "part1" | "part2" | "part3" | "result">("intro");
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);

  // Search Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (matchStatus === "searching") {
      interval = setInterval(() => {
        setSearchSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setSearchSeconds(0);
    }
    return () => clearInterval(interval);
  }, [matchStatus]);

  // Handle local camera stream
  useEffect(() => {
    if (activeMode === "omegle" && isVideoOn) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: true })
        .then((stream) => {
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          // Fallback if camera permissions are restricted
        });
    }
  }, [activeMode, isVideoOn]);

  // Start Realtime Match Search
  const startRealtimeMatching = () => {
    setActiveMode("omegle");
    setMatchStatus("searching");
    setChatMessages([
      {
        id: "1",
        sender: "system",
        text: "Connected to IELTS Wallet Realtime Network. Searching candidate matching Band " + targetBandFilter + "...",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    // Simulate finding candidate in 3 seconds
    setTimeout(() => {
      setMatchStatus("connected");
      const partner = CANDIDATE_PROFILES[currentCandidateIndex];
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "system",
          text: `Matched with ${partner.name} (${partner.country}). Target Band: ${partner.targetBand}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        {
          id: (Date.now() + 1).toString(),
          sender: "partner",
          text: `Hi! Ready to practice Part 2 together? Let's take 1 min to read the cue card!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 2800);
  };

  // Next Match / Skip Candidate
  const handleNextMatch = () => {
    setMatchStatus("searching");
    const nextIdx = (currentCandidateIndex + 1) % CANDIDATE_PROFILES.length;
    setCurrentCandidateIndex(nextIdx);
    setChatMessages([
      {
        id: Date.now().toString(),
        sender: "system",
        text: "Skipping current partner. Searching for a new candidate...",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    setTimeout(() => {
      setMatchStatus("connected");
      const partner = CANDIDATE_PROFILES[nextIdx];
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "system",
          text: `Connected with ${partner.name} (${partner.country}). Target Band: ${partner.targetBand}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        {
          id: (Date.now() + 1).toString(),
          sender: "partner",
          text: `Hello! Excited to practice speaking with you! Should we start?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 2200);
  };

  // Send Chat Message
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "you",
      text: inputMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages((prev) => [...prev, newMsg]);
    setInputMessage("");

    // Simulate partner quick reply
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          sender: "partner",
          text: "Sounds great! Let's start the timer now.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1500);
  };

  // Prep Timer Effect
  useEffect(() => {
    let t: NodeJS.Timeout;
    if (isPrepTimerRunning && prepTimer > 0) {
      t = setInterval(() => setPrepTimer((p) => p - 1), 1000);
    } else if (prepTimer === 0) {
      setIsPrepTimerRunning(false);
    }
    return () => clearInterval(t);
  }, [isPrepTimerRunning, prepTimer]);

  const currentPartner = CANDIDATE_PROFILES[currentCandidateIndex];
  const currentCard = IELTS_CUE_CARDS[selectedTopicIndex];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-10 max-w-7xl flex flex-col">
        
        {/* Back Navigation Bar if in interactive mode */}
        {activeMode !== "select" && (
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
            <Button
              onClick={() => setActiveMode("select")}
              variant="outline"
              size="sm"
              className="rounded-full gap-2 border-border hover:bg-muted font-bold text-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Practice Hub</span>
            </Button>

            <div className="flex items-center gap-3">
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 px-3 py-1 font-bold text-xs rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                <span>1,240 IELTS Test Takers Online</span>
              </Badge>
            </div>
          </div>
        )}

        {/* MODE SELECTOR LANDING SCREEN */}
        {activeMode === "select" && (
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
                      AI Band Score Evaluation
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                      Start with AI Agent
                    </h3>
                    <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-2 leading-relaxed">
                      Practice all 3 parts of the official IELTS speaking exam with our virtual AI Examiner. Get real-time audio prompts and comprehensive band scoring feedback.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Full Part 1, 2 & 3 IELTS Exam Questions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Instant Fluency, Grammar & Vocab Band Breakdown</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Unlimited 24/7 Practice Sessions</span>
                    </div>
                  </div>
                </div>

                <div className="pt-8 relative z-10">
                  <Button
                    onClick={() => setActiveMode("agent")}
                    className="w-full bg-gradient-primary hover:bg-gradient-primary-hover text-white font-extrabold text-sm uppercase tracking-wider h-14 rounded-2xl shadow-xl shadow-primary/25 transition-all group-hover:scale-[1.02]"
                  >
                    <span>Start with AI Agent</span>
                    <Bot className="w-4 h-4 ml-2" />
                  </Button>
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
                    onClick={startRealtimeMatching}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-sm uppercase tracking-wider h-14 rounded-2xl shadow-xl shadow-emerald-500/25 transition-all group-hover:scale-[1.02]"
                  >
                    <span>Launch Realtime Match</span>
                    <Zap className="w-4 h-4 ml-2 fill-current" />
                  </Button>
                </div>
              </motion.div>

            </div>
          </div>
        )}

        {/* OMEGLE-STYLE REALTIME MATCHING INTERFACE */}
        {activeMode === "omegle" && (
          <div className="flex-1 flex flex-col space-y-4">
            
            {/* Top Bar Header */}
            <div className="bg-card border border-border rounded-2xl px-5 py-3.5 flex items-center justify-between shadow-sm flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-muted-foreground">Match Status</div>
                  <div className="text-sm font-black text-foreground flex items-center gap-2">
                    {matchStatus === "searching" ? (
                      <span className="text-amber-500 flex items-center gap-1.5">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Searching for a candidate partner... ({searchSeconds}s)
                      </span>
                    ) : (
                      <span className="text-emerald-500 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Connected with {currentPartner.name} ({currentPartner.country})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 font-bold text-xs rounded-full">
                  Target Band: {targetBandFilter}
                </Badge>

                <Button
                  onClick={handleNextMatch}
                  size="sm"
                  className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-black text-xs uppercase tracking-wider rounded-xl px-4 shadow-md shadow-rose-600/20"
                >
                  <SkipForward className="w-4 h-4 mr-1.5" />
                  <span>Next Partner</span>
                </Button>
              </div>
            </div>

            {/* Main Omegle Split View Grid */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[480px]">
              
              {/* Left Column: Video Feeds (8 Cols on Desktop) */}
              <div className="lg:col-span-8 flex flex-col space-y-4">
                
                {/* Remote Stream Video Box */}
                <div className="relative flex-1 min-h-[320px] rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-2xl">
                  
                  {/* SEARCHING RADAR SCAN ANIMATION STATE */}
                  {matchStatus === "searching" && (
                    <div className="text-center space-y-5 p-6 relative z-10 flex flex-col items-center">
                      <div className="relative flex items-center justify-center">
                        <div className="w-32 h-32 rounded-full border-2 border-emerald-500/40 animate-ping absolute" />
                        <div className="w-24 h-24 rounded-full border-2 border-cyan-500/50 animate-pulse absolute" />
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/40">
                          <Globe className="w-8 h-8 text-white animate-spin" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-lg font-black text-white uppercase tracking-tight">
                          Looking for Candidate Partner...
                        </h4>
                        <p className="text-xs font-medium text-slate-400 max-w-sm">
                          Filtering active online test takers targeting Band {targetBandFilter}...
                        </p>
                      </div>

                      <div className="bg-slate-900/80 border border-slate-800 backdrop-blur-md px-4 py-2 rounded-xl text-[11px] font-semibold text-slate-300">
                        💡 IELTS Tip: Speak clearly and elaborate on your Part 2 points.
                      </div>
                    </div>
                  )}

                  {/* CONNECTED PEER VIDEO SIMULATION STATE */}
                  {matchStatus === "connected" && (
                    <div className="w-full h-full relative flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950">
                      {/* Partner Avatar / Video Artwork */}
                      <div className="relative flex flex-col items-center space-y-3 z-10">
                        <motion.div
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className={`w-28 h-28 rounded-full ${currentPartner.avatarBg} flex items-center justify-center shadow-2xl border-4 border-white/20`}
                        >
                          <User className="w-14 h-14 text-white" />
                        </motion.div>

                        <div className="text-center">
                          <div className="text-lg font-black text-white">{currentPartner.name}</div>
                          <div className="text-xs font-semibold text-slate-300 flex items-center justify-center gap-1.5">
                            <span>{currentPartner.country}</span>
                            <span>•</span>
                            <span className="text-amber-400 font-bold">Target Band {currentPartner.targetBand}</span>
                          </div>
                        </div>

                        {/* Simulated Audio Waveform Bar */}
                        <div className="flex items-center gap-1 pt-2">
                          <div className="w-1.5 h-6 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <div className="w-1.5 h-10 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <div className="w-1.5 h-4 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          <div className="w-1.5 h-8 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "100ms" }} />
                          <div className="w-1.5 h-5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "200ms" }} />
                        </div>
                      </div>

                      {/* Top Overlay Badge */}
                      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/50">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-bold text-white">{currentPartner.name} (Live Stream)</span>
                      </div>
                    </div>
                  )}

                  {/* Local Camera Picture-in-Picture Box (Bottom Right) */}
                  <div className="absolute bottom-4 right-4 z-30 w-36 h-28 sm:w-48 sm:h-36 rounded-2xl overflow-hidden bg-slate-900 border-2 border-white/20 shadow-2xl flex items-center justify-center">
                    {isVideoOn ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-400">
                        <VideoOff className="w-6 h-6" />
                        <span className="text-[10px] font-bold">Camera Off</span>
                      </div>
                    )}

                    <div className="absolute bottom-2 left-2 z-10 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-bold text-white">
                      You {isMicOn ? "🎤" : "🔇"}
                    </div>
                  </div>
                </div>

                {/* Assigned IELTS Cue Card Drawer Panel */}
                <div className="bg-card border border-border rounded-3xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-primary/10 text-primary border-primary/20 px-2.5 py-0.5 text-[11px] font-extrabold uppercase">
                        {currentCard.part}
                      </Badge>
                      <span className="text-xs font-bold text-muted-foreground">Assigned Practice Card</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => {
                          setPrepTimer(60);
                          setIsPrepTimerRunning(true);
                        }}
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs font-bold rounded-xl gap-1.5"
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span>Prep Timer: {prepTimer}s</span>
                      </Button>

                      <Button
                        onClick={() => setSelectedTopicIndex((prev) => (prev + 1) % IELTS_CUE_CARDS.length)}
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs font-bold rounded-xl gap-1 text-muted-foreground hover:text-foreground"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>New Cue Card</span>
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-base sm:text-lg font-black text-foreground">{currentCard.title}</h4>
                    <p className="text-xs font-bold text-muted-foreground mt-1">You should say:</p>
                    <ul className="list-disc list-inside text-xs font-medium text-muted-foreground space-y-1 mt-1.5">
                      {currentCard.prompts.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>

              {/* Right Column: Live Chat & Controls (4 Cols on Desktop) */}
              <div className="lg:col-span-4 flex flex-col space-y-4">
                
                {/* Live Chat Box */}
                <div className="flex-1 bg-card border border-border rounded-3xl p-4 flex flex-col justify-between shadow-sm min-h-[360px]">
                  
                  <div className="flex items-center justify-between border-b border-border pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-primary" />
                      <span className="text-xs font-black uppercase tracking-wider">Peer Live Chat</span>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground">Encrypted</span>
                  </div>

                  {/* Messages Scroll Area */}
                  <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[320px] pr-1 no-scrollbar">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.sender === "you"
                            ? "items-end"
                            : msg.sender === "partner"
                            ? "items-start"
                            : "items-center"
                        }`}
                      >
                        {msg.sender === "system" ? (
                          <div className="bg-muted text-muted-foreground text-[10px] font-semibold px-3 py-1 rounded-full my-1 text-center">
                            {msg.text}
                          </div>
                        ) : (
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs font-medium ${
                              msg.sender === "you"
                                ? "bg-gradient-primary text-white rounded-br-none"
                                : "bg-muted text-foreground border border-border rounded-bl-none"
                            }`}
                          >
                            <div>{msg.text}</div>
                            <div
                              className={`text-[9px] mt-0.5 ${
                                msg.sender === "you" ? "text-slate-200" : "text-muted-foreground"
                              }`}
                            >
                              {msg.timestamp}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Quick Preset Response Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto py-2 border-t border-border no-scrollbar">
                    <button
                      onClick={() => setInputMessage("Ready to start Part 2!")}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-muted hover:bg-muted/80 text-foreground border border-border whitespace-nowrap"
                    >
                      Ready for Part 2!
                    </button>
                    <button
                      onClick={() => setInputMessage("Your turn to speak!")}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-muted hover:bg-muted/80 text-foreground border border-border whitespace-nowrap"
                    >
                      Your turn!
                    </button>
                    <button
                      onClick={() => setInputMessage("Great fluency!")}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-muted hover:bg-muted/80 text-foreground border border-border whitespace-nowrap"
                    >
                      Great fluency! 👍
                    </button>
                  </div>

                  {/* Message Input Form */}
                  <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      placeholder="Type a chat message..."
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      className="flex-1 bg-muted text-foreground text-xs font-medium px-3.5 py-2.5 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      className="bg-gradient-primary hover:bg-gradient-primary-hover text-white rounded-xl h-9 w-9 p-0 flex items-center justify-center border-none shadow-md"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </form>

                </div>

                {/* Bottom Media Controls Box */}
                <div className="bg-card border border-border rounded-3xl p-4 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => setIsMicOn(!isMicOn)}
                      variant={isMicOn ? "outline" : "destructive"}
                      size="sm"
                      className="rounded-xl font-bold text-xs gap-1.5 h-10"
                    >
                      {isMicOn ? <Mic className="w-4 h-4 text-emerald-500" /> : <MicOff className="w-4 h-4" />}
                      <span>{isMicOn ? "Mic On" : "Muted"}</span>
                    </Button>

                    <Button
                      onClick={() => setIsVideoOn(!isVideoOn)}
                      variant={isVideoOn ? "outline" : "destructive"}
                      size="sm"
                      className="rounded-xl font-bold text-xs gap-1.5 h-10"
                    >
                      {isVideoOn ? <Video className="w-4 h-4 text-blue-500" /> : <VideoOff className="w-4 h-4" />}
                      <span>{isVideoOn ? "Cam On" : "Cam Off"}</span>
                    </Button>
                  </div>

                  <Button
                    onClick={() => setActiveMode("select")}
                    variant="ghost"
                    size="sm"
                    className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 font-bold text-xs rounded-xl h-10 gap-1.5"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>Leave Match</span>
                  </Button>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* AI AGENT EXAMINER SIMULATION */}
        {activeMode === "agent" && (
          <div className="max-w-4xl mx-auto w-full space-y-6">
            
            {/* Examiner Profile Bar */}
            <div className="bg-card border border-border rounded-3xl p-6 shadow-xl flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary/25">
                  <Bot className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black uppercase tracking-tight">Dr. Elizabeth Vance</h3>
                    <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-[10px]">
                      Certified IELTS Examiner
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground mt-0.5">
                    AI Examiner Voice Simulation Engine v3.2
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-3 py-1 font-bold text-xs rounded-full">
                  Exam Mode: Part 1 - 3
                </Badge>
              </div>
            </div>

            {/* Interactive Audio Recording Simulation Container */}
            <div className="bg-card border border-border rounded-3xl p-8 shadow-xl text-center space-y-8 min-h-[380px] flex flex-col justify-between">
              
              <div className="space-y-4">
                <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-4 py-1 text-xs font-bold rounded-full inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                  <span>Examiner Audio Stream Active</span>
                </Badge>

                <h2 className="text-2xl sm:text-3xl font-black text-foreground">
                  &ldquo;Good afternoon. Can you tell me your full name and where you are from?&rdquo;
                </h2>
                
                <p className="text-xs sm:text-sm font-medium text-muted-foreground max-w-xl mx-auto">
                  Click the microphone button below to record your response. The AI examiner will listen and transcribe your speech.
                </p>
              </div>

              {/* Animated Waveform Visualization */}
              <div className="py-6 flex items-center justify-center gap-2">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={
                      isRecording
                        ? { height: [12, 36, 16, 48, 12] }
                        : { height: 12 }
                    }
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.08
                    }}
                    className={`w-2.5 rounded-full ${
                      isRecording ? "bg-gradient-primary" : "bg-muted"
                    }`}
                  />
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-4">
                <Button
                  onClick={() => setIsRecording(!isRecording)}
                  size="lg"
                  className={`rounded-full px-8 py-6 font-extrabold text-sm uppercase tracking-wider shadow-xl transition-all ${
                    isRecording
                      ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30 animate-pulse"
                      : "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-primary/30 hover:scale-105"
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-5 h-5 mr-2 fill-current" />
                      <span>Stop & Analyze Answer</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5 mr-2" />
                      <span>Start Speaking Response</span>
                    </>
                  )}
                </Button>
              </div>

            </div>

          </div>
        )}

      </main>
    </div>
  );
}
