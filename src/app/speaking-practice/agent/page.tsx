"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Sparkles,
  Bot,
  Mic,
  MicOff,
  PhoneOff,
  PhoneCall,
  MessageSquare,
  Clock,
  Award,
  AlertCircle,
  RefreshCw,
  Copy,
  Check,
  BookOpen,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { getVapiClient } from "@/lib/ai/vapi.sdk";
import type Vapi from "@vapi-ai/web";
import { VAPI_ASSISTANT_ID, VAPI_ASSISTANT_CONFIG } from "@/lib/ai/vapi-config";
import { IELTS_CUE_CARDS } from "../data";

interface TranscriptMessage {
  id?: string;
  role: "assistant" | "user" | "system";
  text: string;
  isPartial?: boolean;
  completedText?: string;
  timestamp: string;
}

interface VapiMessage {
  type: string;
  role?: string;
  transcript?: string;
  transcriptType?: string;
  [key: string]: unknown;
}

interface VapiError {
  message?: string;
  error?: {
    message?: string;
  };
}

export default function SpeakingAgentPage() {
  const [callStatus, setCallStatus] = useState<"idle" | "connecting" | "connected">("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [activeSpeaker, setActiveSpeaker] = useState<"assistant" | "user" | "none">("none");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Call duration counter
  const [callDuration, setCallDuration] = useState(0);

  // Transcripts
  const [messages, setMessages] = useState<TranscriptMessage[]>([
    {
      role: "system",
      text: "Welcome to IELTS AI Examiner Practice! Click 'Start Practice Session' below to begin your full speaking assessment.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);

  // Selected Cue Card for reference & Collapsible state
  const [selectedCueCardIndex, setSelectedCueCardIndex] = useState(0);
  const [isCueCardExpanded, setIsCueCardExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  // Timer for Part 2 Prep
  const [prepTimer, setPrepTimer] = useState(60);
  const [isPrepActive, setIsPrepActive] = useState(false);

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll transcript to bottom
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle call timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (callStatus === "connected") {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [callStatus]);

  // Handle Prep Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPrepActive && prepTimer > 0) {
      timer = setInterval(() => {
        setPrepTimer((prev) => prev - 1);
      }, 1000);
    } else if (prepTimer === 0) {
      setIsPrepActive(false);
    }
    return () => clearInterval(timer);
  }, [isPrepActive, prepTimer]);

  // Setup Vapi Listeners
  useEffect(() => {
    // Load the SDK in the background after the page renders, then attach listeners.
    let vapi: Vapi | null = null;
    let cancelled = false;

    const onCallStart = () => {
      setCallStatus("connected");
      setErrorMessage(null);
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          text: "Call connected. AI Examiner (Savannah) is initializing...",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    };

    const onCallEnd = () => {
      setCallStatus("idle");
      setVolumeLevel(0);
      setActiveSpeaker("none");
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          text: "Session ended. Review your transcript above for feedback and vocabulary performance.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    };

    const onSpeechStart = () => {
      // Handled by message events
    };

    const onSpeechEnd = () => {
      setActiveSpeaker("none");
    };

    const onVolumeLevel = (volume: number) => {
      setVolumeLevel(volume);
    };

    const onMessage = (message: VapiMessage) => {
      if (message.type === "transcript") {
        const { role, transcript, transcriptType } = message;
        if (!transcript || !transcript.trim()) return;

        if (role === "assistant") {
          setActiveSpeaker("assistant");
        } else if (role === "user") {
          setActiveSpeaker("user");
        }

        setMessages((prev) => {
          const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          const lastMsg = prev[prev.length - 1];
          const textClean = transcript.trim();

          // Group all transcript sentences of the same speaker turn into ONE continuous bubble
          if (lastMsg && lastMsg.role === role) {
            if (transcriptType === "partial") {
              const base = lastMsg.completedText || "";
              let newText = textClean;
              if (base) {
                newText = textClean.startsWith(base) ? textClean : `${base} ${textClean}`;
              }
              return [
                ...prev.slice(0, -1),
                {
                  role: role as "assistant" | "user",
                  text: newText,
                  isPartial: true,
                  completedText: base,
                  timestamp: lastMsg.timestamp
                }
              ];
            } else {
              // Final segment for current turn
              const base = lastMsg.completedText || "";
              let updated = textClean;
              if (base) {
                if (textClean.startsWith(base)) {
                  updated = textClean;
                } else if (!base.endsWith(textClean)) {
                  updated = `${base} ${textClean}`.trim();
                } else {
                  updated = base;
                }
              }
              return [
                ...prev.slice(0, -1),
                {
                  role: role as "assistant" | "user",
                  text: updated,
                  isPartial: false,
                  completedText: updated,
                  timestamp: lastMsg.timestamp
                }
              ];
            }
          } else {
            // New speaker turn starts a new bubble
            return [
              ...prev,
              {
                role: role as "assistant" | "user",
                text: textClean,
                isPartial: transcriptType === "partial",
                completedText: transcriptType === "final" ? textClean : "",
                timestamp
              }
            ];
          }
        });
      }
    };

    const onError = (err: VapiError) => {
      console.error("Vapi Error Event:", err);
      const msg = err?.message || err?.error?.message || "Vapi connection error occurred.";
      setErrorMessage(msg);
      setCallStatus("idle");
    };

    getVapiClient()
      .then((client) => {
        if (cancelled) return;
        vapi = client;
        client.on("call-start", onCallStart);
        client.on("call-end", onCallEnd);
        client.on("speech-start", onSpeechStart);
        client.on("speech-end", onSpeechEnd);
        client.on("volume-level", onVolumeLevel);
        client.on("message", onMessage as (msg: unknown) => void);
        client.on("error", onError as (err: unknown) => void);
      })
      .catch((err) => {
        console.error("Failed to load voice SDK:", err);
        setErrorMessage("Could not load the voice agent. Please check your connection and reload.");
      });

    return () => {
      cancelled = true;
      if (!vapi) return;
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("volume-level", onVolumeLevel);
      vapi.off("message", onMessage as (msg: unknown) => void);
      vapi.off("error", onError as (err: unknown) => void);
    };
  }, []);

  // Handle Start Call
  const startCall = async () => {
    setErrorMessage(null);
    setCallStatus("connecting");

    let vapi: Vapi;
    try {
      vapi = await getVapiClient();
    } catch {
      setErrorMessage("Could not load the voice agent. Please check your connection and try again.");
      setCallStatus("idle");
      return;
    }

    try {
      if (VAPI_ASSISTANT_ID) {
        await vapi.start(VAPI_ASSISTANT_ID);
      } else {
        await vapi.start(VAPI_ASSISTANT_CONFIG as unknown as Parameters<typeof vapi.start>[0]);
      }
    } catch (err: unknown) {
      console.warn("Attempting start with full inline assistant config...", err);
      try {
        await vapi.start(VAPI_ASSISTANT_CONFIG as unknown as Parameters<typeof vapi.start>[0]);
      } catch (fallbackErr: unknown) {
        console.error("Failed to start Vapi call:", fallbackErr);
        const errObj = fallbackErr as VapiError;
        setErrorMessage(
          errObj?.message ||
            "Unable to connect to AI voice agent. Please make sure microphone permission is granted."
        );
        setCallStatus("idle");
      }
    }
  };

  // Handle End Call
  const stopCall = async () => {
    try {
      const vapi = await getVapiClient();
      await vapi.stop();
    } catch (err) {
      console.error("Error stopping call:", err);
    } finally {
      setCallStatus("idle");
    }
  };

  // Toggle Mute
  const toggleMute = () => {
    const newMuteState = !isMuted;
    setIsMuted(newMuteState);
    getVapiClient()
      .then((vapi) => vapi.setMuted(newMuteState))
      .catch((err) => console.error("Failed to set mute:", err));
  };

  // Copy transcript
  const copyTranscript = () => {
    const text = messages
      .map((m) => `[${m.timestamp}] ${m.role.toUpperCase()}: ${m.text}`)
      .join("\n\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format Duration
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const currentCueCard = IELTS_CUE_CARDS[selectedCueCardIndex];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 max-w-7xl flex flex-col space-y-6">
        
        {/* Navigation & Status Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border flex-wrap gap-4">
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

          <div className="flex items-center gap-3">
            {callStatus === "connected" && (
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-3.5 py-1.5 font-bold text-xs rounded-full flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                <Clock className="w-3.5 h-3.5" />
                <span>Live Call: {formatTime(callDuration)}</span>
              </Badge>
            )}

            <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-3.5 py-1.5 font-bold text-xs rounded-full flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              <span>Vapi AI IELTS Examiner (Gemini 3.5 Flash)</span>
            </Badge>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setErrorMessage(null)}
              className="text-xs hover:bg-destructive/10"
            >
              Dismiss
            </Button>
          </motion.div>
        )}

        {/* Main Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">

          {/* Left Column: AI Examiner Visualizer & Call Controls (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Visualizer Hero Card */}
            <div className="bg-card border-2 border-border rounded-3xl p-6 sm:p-8 shadow-xl text-center space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[70px] rounded-full pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 blur-[70px] rounded-full pointer-events-none" />

              {/* Status Header */}
              <div className="flex items-center justify-center gap-2">
                {callStatus === "idle" && (
                  <Badge variant="outline" className="text-muted-foreground font-bold text-xs rounded-full px-3 py-1">
                    Examiner Offline
                  </Badge>
                )}
                {callStatus === "connecting" && (
                  <Badge className="bg-yellow-500/10 text-yellow-600 border border-yellow-500/20 font-bold text-xs rounded-full px-3 py-1 animate-pulse">
                    Connecting to Savannah...
                  </Badge>
                )}
                {callStatus === "connected" && activeSpeaker === "assistant" && (
                  <Badge className="bg-blue-500/10 text-blue-600 border border-blue-500/20 font-bold text-xs rounded-full px-3 py-1 animate-pulse">
                    Examiner Speaking...
                  </Badge>
                )}
                {callStatus === "connected" && activeSpeaker === "user" && (
                  <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-bold text-xs rounded-full px-3 py-1 animate-pulse">
                    Listening to You...
                  </Badge>
                )}
                {callStatus === "connected" && activeSpeaker === "none" && (
                  <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-bold text-xs rounded-full px-3 py-1">
                    Ready & Listening
                  </Badge>
                )}
              </div>

              {/* Animated Avatar / Soundwave Container */}
              <div className="relative py-8 flex items-center justify-center">
                {/* Dynamic Pulsing Rings when Voice is active */}
                {callStatus === "connected" && (
                  <>
                    <motion.div
                      animate={{
                        scale: 1 + Math.min(volumeLevel * 1.5, 0.6),
                        opacity: 0.2 + volumeLevel * 0.5
                      }}
                      transition={{ duration: 0.1 }}
                      className="absolute w-44 h-44 rounded-full bg-primary/20 blur-md pointer-events-none"
                    />
                    <motion.div
                      animate={{
                        scale: 1 + Math.min(volumeLevel * 2.2, 1.0),
                        opacity: 0.15 + volumeLevel * 0.4
                      }}
                      transition={{ duration: 0.15 }}
                      className="absolute w-56 h-56 rounded-full bg-purple-500/15 blur-lg pointer-events-none"
                    />
                  </>
                )}

                {/* Central Avatar Box */}
                <div className="relative z-10 w-28 h-28 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-2xl shadow-primary/30 border-4 border-background">
                  <Bot className="w-14 h-14 text-white" />
                </div>
              </div>

              {/* Examiner Info */}
              <div className="space-y-1">
                <h2 className="text-xl font-black uppercase tracking-tight">
                  Savannah
                </h2>
                <p className="text-muted-foreground text-xs font-semibold">
                  Official Certified AI Examiner (Google Gemini 3.5)
                </p>
              </div>

              {/* Call Controls */}
              <div className="pt-4 space-y-3">
                {callStatus === "idle" ? (
                  <Button
                    onClick={startCall}
                    className="w-full bg-gradient-primary hover:bg-gradient-primary-hover text-white font-extrabold text-sm uppercase tracking-wider h-14 rounded-2xl shadow-xl shadow-primary/25 transition-all hover:scale-[1.02] flex items-center justify-center gap-3"
                  >
                    <PhoneCall className="w-5 h-5" />
                    <span>Start Practice Session</span>
                  </Button>
                ) : callStatus === "connecting" ? (
                  <Button
                    disabled
                    className="w-full bg-muted text-muted-foreground font-bold text-sm uppercase tracking-wider h-14 rounded-2xl flex items-center justify-center gap-3"
                  >
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Connecting Voice Engine...</span>
                  </Button>
                ) : (
                  <div className="flex items-center gap-3">
                    <Button
                      onClick={toggleMute}
                      variant={isMuted ? "destructive" : "outline"}
                      className="flex-1 h-14 rounded-2xl font-bold text-xs uppercase gap-2 border-2"
                    >
                      {isMuted ? (
                        <>
                          <MicOff className="w-4 h-4" />
                          <span>Unmute Mic</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" />
                          <span>Mute Mic</span>
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={stopCall}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white h-14 rounded-2xl font-bold text-xs uppercase gap-2 shadow-lg shadow-red-600/25"
                    >
                      <PhoneOff className="w-4 h-4" />
                      <span>End Practice</span>
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* EXPANDABLE IELTS Cue Card Reference Widget */}
            <div className="bg-card border-2 border-border rounded-3xl p-5 shadow-xl transition-all">
              
              {/* Header Row - Clickable to toggle expand */}
              <div className="flex items-center justify-between gap-3">
                <div 
                  onClick={() => setIsCueCardExpanded(!isCueCardExpanded)}
                  className="flex items-center gap-2 cursor-pointer select-none flex-1 group"
                >
                  <BookOpen className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <h3 className="font-extrabold text-xs sm:text-sm uppercase tracking-tight text-foreground group-hover:text-primary transition-colors">
                    Part 2 Cue Card Topic
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedCueCardIndex}
                    onChange={(e) => setSelectedCueCardIndex(Number(e.target.value))}
                    className="bg-muted text-foreground font-bold text-xs rounded-xl px-2.5 py-1 border border-border focus:outline-none"
                  >
                    {IELTS_CUE_CARDS.map((card, idx) => (
                      <option key={idx} value={idx}>
                        Topic {idx + 1}
                      </option>
                    ))}
                  </select>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setIsCueCardExpanded(!isCueCardExpanded)}
                    className="w-8 h-8 rounded-xl hover:bg-muted transition-colors"
                  >
                    {isCueCardExpanded ? (
                      <ChevronUp className="w-4 h-4 text-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Title Preview */}
              <div 
                onClick={() => setIsCueCardExpanded(!isCueCardExpanded)}
                className="mt-3 cursor-pointer select-none p-3 rounded-2xl bg-muted/40 hover:bg-muted/70 transition-colors border border-border/50 flex items-center justify-between gap-2"
              >
                <p className="font-bold text-xs sm:text-sm text-foreground line-clamp-1">
                  {currentCueCard.title}
                </p>
                {!isCueCardExpanded && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary shrink-0">
                    Expand
                  </span>
                )}
              </div>

              {/* Collapsible Content */}
              <AnimatePresence>
                {isCueCardExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 space-y-3">
                      <div className="bg-muted/50 rounded-2xl p-4 space-y-2 border border-border/50">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                          You should say:
                        </p>
                        <ul className="space-y-1.5 text-xs font-medium text-foreground">
                          {currentCueCard.prompts.map((prompt, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                              <span>{prompt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* 1 Min Prep Timer */}
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-purple-500" />
                          <span className="text-xs font-bold">
                            Prep Timer: {prepTimer}s
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setPrepTimer(60);
                            setIsPrepActive(!isPrepActive);
                          }}
                          className="h-8 text-xs font-bold rounded-xl"
                        >
                          {isPrepActive ? "Pause Timer" : "Start 1-Min Prep"}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>

          {/* Right Column: Live Transcript & Analysis (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Live Transcript Container - Vapi Style Chat */}
            <div className="bg-card border-2 border-border rounded-3xl p-6 shadow-xl flex flex-col h-[640px]">
              
              {/* Transcript Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-primary" />
                  <h3 className="font-extrabold text-sm uppercase tracking-tight">
                    Transcript and Chat
                  </h3>
                  <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 rounded-md">
                    Live Session
                  </Badge>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={copyTranscript}
                  className="rounded-xl text-xs font-bold gap-1.5 hover:bg-muted"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Transcript</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Scrollable Transcript Messages */}
              <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-2 scrollbar-thin">
                {messages.map((msg, index) => {
                  if (msg.role === "system") {
                    return (
                      <div key={index} className="text-center my-3">
                        <span className="inline-block bg-muted/80 text-muted-foreground text-[11px] font-semibold px-3.5 py-1.5 rounded-full border border-border">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  const isAssistant = msg.role === "assistant";

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex flex-col ${isAssistant ? "items-start" : "items-end"}`}
                    >
                      {/* Vapi Style Header Label */}
                      <div className="flex items-center gap-2 mb-1.5 px-1">
                        <span
                          className={`text-xs font-bold tracking-tight ${
                            isAssistant
                              ? "text-emerald-500 dark:text-emerald-400"
                              : "text-amber-500 dark:text-amber-400"
                          }`}
                        >
                          {isAssistant ? "Assistant" : "User"}
                        </span>
                      </div>

                      {/* Single Unified Turn Chat Bubble */}
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3.5 text-xs sm:text-sm font-medium leading-relaxed shadow-sm transition-all ${
                          isAssistant
                            ? "bg-slate-900/90 text-slate-100 border border-slate-700/70 rounded-tl-xs"
                            : "bg-amber-950/40 text-amber-100 border border-amber-500/30 rounded-tr-xs"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        {msg.isPartial && (
                          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping ml-2 align-middle" />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={transcriptEndRef} />
              </div>

              {/* IELTS Assessment Focus Guide Footer */}
              <div className="pt-4 border-t border-border bg-muted/30 -mx-6 -mb-6 p-4 rounded-b-3xl flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-2 font-medium">
                  <Award className="w-4 h-4 text-purple-500" />
                  <span>Evaluation criteria: Fluency, Grammar, Vocab & Pronunciation</span>
                </div>
                <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 text-[10px] font-bold">
                  Band 9 Coach
                </Badge>
              </div>

            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
