"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  SkipForward,
  Globe,
  ArrowLeft,
  CheckCircle2,
  PhoneOff,
  Clock,
  RotateCcw,
  RefreshCw,
  User,
  MessageSquare,
  Send
} from "lucide-react";
import { CANDIDATE_PROFILES, IELTS_CUE_CARDS, ChatMessage } from "../data";

function RealtimeContent() {
  const searchParams = useSearchParams();
  const initialTargetBand = searchParams.get("targetBand") || "7.0+";
  const initialTopicIndex = parseInt(searchParams.get("topic") || "0", 10);

  const [matchStatus, setMatchStatus] = useState<"searching" | "connected">("searching");
  const [searchSeconds, setSearchSeconds] = useState(0);
  const [currentCandidateIndex, setCurrentCandidateIndex] = useState(0);
  const [targetBandFilter, setTargetBandFilter] = useState(initialTargetBand);
  const [selectedTopicIndex, setSelectedTopicIndex] = useState(
    isNaN(initialTopicIndex) ? 0 : initialTopicIndex
  );
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [prepTimer, setPrepTimer] = useState(60);
  const [isPrepTimerRunning, setIsPrepTimerRunning] = useState(false);

  // Video stream state
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "system",
      text: "Connected to IELTS Wallet Realtime Network. Searching candidate matching Band " + initialTargetBand + "...",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");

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
    if (isVideoOn) {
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
  }, [isVideoOn]);

  // Simulate initial match finding after 2.5 seconds
  useEffect(() => {
    const t = setTimeout(() => {
      setMatchStatus("connected");
      const partner = CANDIDATE_PROFILES[0];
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
    }, 2500);

    return () => clearTimeout(t);
  }, []);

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

  const currentPartner = CANDIDATE_PROFILES[currentCandidateIndex];
  const currentCard = IELTS_CUE_CARDS[selectedTopicIndex] || IELTS_CUE_CARDS[0];

  return (
    <div className="flex-1 flex flex-col space-y-4">
      {/* Back Navigation & Status Bar */}
      <div className="flex items-center justify-between pb-2 flex-wrap gap-3">
        <Link href="/speaking-practice">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full gap-2 border-border hover:bg-muted font-bold text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Practice Hub</span>
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-3 py-1 font-bold text-xs rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
            <span>1,240 Test Takers Live Online</span>
          </Badge>
        </div>
      </div>

      {/* Top Header Card */}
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

                  {/* Audio Waveform Bar */}
                  <div className="flex items-center gap-1 pt-2">
                    <div className="w-1.5 h-6 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-10 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-4 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    <div className="w-1.5 h-8 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "100ms" }} />
                    <div className="w-1.5 h-5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "200ms" }} />
                  </div>
                </div>

                <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/50">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-white">{currentPartner.name} (Live Stream)</span>
                </div>
              </div>
            )}

            {/* Local Camera Picture-in-Picture Box */}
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
            <div className="flex items-center justify-between border-b border-border pb-3 flex-wrap gap-2">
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

            <Link href="/speaking-practice">
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 font-bold text-xs rounded-xl h-10 gap-1.5"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Leave Match</span>
              </Button>
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}

export default function SpeakingRealtimePage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6 md:py-10 max-w-7xl flex flex-col">
        <Suspense fallback={
          <div className="flex-1 flex items-center justify-center p-12 text-center text-muted-foreground font-bold">
            Loading Realtime Matcher...
          </div>
        }>
          <RealtimeContent />
        </Suspense>
      </main>
    </div>
  );
}
