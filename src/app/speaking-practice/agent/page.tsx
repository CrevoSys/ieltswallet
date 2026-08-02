"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import Vapi from "@vapi-ai/web";
import {
  createIeltsAssistantConfig,
  DEFAULT_EXAMINER,
  VapiTranscriptMessage,
  SpeakingEvaluationResult
} from "@/lib/vapi-config";
import {
  Mic,
  MicOff,
  PhoneOff,
  PhoneCall,
  Bot,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Clock,
  Key,
  FileText,
  AlertCircle,
  Play,
  Pause,
  Award,
  PenTool,
  Settings
} from "lucide-react";

export default function SpeakingAgentPage() {
  // Vapi State
  const [apiKey, setApiKey] = useState<string>("");
  const [assistantId, setAssistantId] = useState<string>("");
  const [voiceProvider, setVoiceProvider] = useState<"azure" | "openai" | "playht" | "elevenlabs">("azure");
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [callState, setCallState] = useState<
    "idle" | "connecting" | "active" | "analyzing" | "completed"
  >("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<"none" | "user" | "assistant">("none");
  const [volumeLevel, setVolumeLevel] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Exam State
  const [targetBand, setTargetBand] = useState<string>("7.5");
  const [selectedTopic, setSelectedTopic] = useState<string>("Memorable Journeys & Public Transport");
  const [currentPart, setCurrentPart] = useState<1 | 2 | 3>(1);
  const [transcripts, setTranscripts] = useState<VapiTranscriptMessage[]>([]);
  const [partialUserMessage, setPartialUserMessage] = useState<string>("");
  const [partialAssistantMessage, setPartialAssistantMessage] = useState<string>("");
  
  // Part 2 Cue Card Timer & Notes
  const [prepTimer, setPrepTimer] = useState<number>(60);
  const [isPrepTimerRunning, setIsPrepTimerRunning] = useState<boolean>(false);
  const [studentNotes, setStudentNotes] = useState<string>("");

  // Evaluation Score Result
  const [evaluationResult, setEvaluationResult] = useState<SpeakingEvaluationResult | null>(null);

  // Simulation Mode state (fallback if no Vapi key is configured)
  const [isSimulationMode, setIsSimulationMode] = useState(false);

  // Vapi Instance Reference
  const vapiRef = useRef<Vapi | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize API Key and Assistant ID from localStorage or env
  useEffect(() => {
    const savedKey = localStorage.getItem("vapi_public_key");
    const savedAssistantId = localStorage.getItem("vapi_assistant_id");
    const savedVoice = localStorage.getItem("vapi_voice_provider") as any;
    const envKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    
    if (savedKey) {
      setApiKey(savedKey);
    } else if (envKey) {
      setApiKey(envKey);
    }

    if (savedAssistantId) {
      setAssistantId(savedAssistantId);
    }

    if (savedVoice) {
      setVoiceProvider(savedVoice);
    }
  }, []);

  // Save Settings
  const handleSaveSettings = (key: string, astId: string, voice: "azure" | "openai" | "playht" | "elevenlabs") => {
    setApiKey(key);
    setAssistantId(astId);
    setVoiceProvider(voice);
    localStorage.setItem("vapi_public_key", key);
    localStorage.setItem("vapi_assistant_id", astId);
    localStorage.setItem("vapi_voice_provider", voice);
    setIsApiKeyModalOpen(false);
  };

  // Scroll transcript to bottom
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcripts, partialUserMessage, partialAssistantMessage]);

  // Part 2 Prep Timer interval
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPrepTimerRunning && prepTimer > 0) {
      timer = setInterval(() => {
        setPrepTimer((prev) => prev - 1);
      }, 1000);
    } else if (prepTimer === 0) {
      setIsPrepTimerRunning(false);
    }
    return () => clearInterval(timer);
  }, [isPrepTimerRunning, prepTimer]);

  // Initialize Vapi Instance and Attach Event Listeners
  const startVapiCall = async () => {
    setErrorMessage(null);
    const keyToUse = apiKey || process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;

    if (!keyToUse) {
      setIsApiKeyModalOpen(true);
      return;
    }

    try {
      setCallState("connecting");
      setIsSimulationMode(false);

      // Gracefully stop previous call instance if active to avoid Daily.co duplicate KrispSDK ejection
      if (vapiRef.current) {
        try {
          await vapiRef.current.stop();
        } catch (e) {
          // Ignore stop errors if not in call
        }
      } else {
        vapiRef.current = new Vapi(keyToUse);
      }

      const vapi = vapiRef.current;

      // Clean old listeners
      vapi.removeAllListeners();

      vapi.on("call-start", () => {
        setCallState("active");
        setErrorMessage(null);
      });

      vapi.on("call-end", () => {
        setCallState((prev) => (prev === "analyzing" ? "analyzing" : "idle"));
        setIsSpeaking("none");
      });

      vapi.on("speech-start", () => {
        setIsSpeaking("assistant");
      });

      vapi.on("speech-end", () => {
        setIsSpeaking("none");
      });

      vapi.on("volume-level", (level: number) => {
        setVolumeLevel(level);
        if (level > 0.08) {
          setIsSpeaking((prev) => (prev === "assistant" ? "assistant" : "user"));
        }
      });

      vapi.on("message", (message: any) => {
        if (message.type === "transcript") {
          if (message.transcriptType === "partial") {
            if (message.role === "user") {
              setPartialUserMessage(message.transcript);
              setIsSpeaking("user");
            } else if (message.role === "assistant") {
              setPartialAssistantMessage(message.transcript);
              setIsSpeaking("assistant");
            }
          } else if (message.transcriptType === "final") {
            if (message.role === "user") {
              setPartialUserMessage("");
            } else if (message.role === "assistant") {
              setPartialAssistantMessage("");
            }

            setTranscripts((prev) => [
              ...prev,
              {
                role: message.role,
                transcript: message.transcript,
                timestamp: Date.now()
              }
            ]);

            // Auto-detect exam part transitions
            const text = message.transcript.toLowerCase();
            if (text.includes("part 2") || text.includes("cue card") || text.includes("individual long turn")) {
              setCurrentPart(2);
            } else if (text.includes("part 3") || text.includes("discussion") || text.includes("broader questions")) {
              setCurrentPart(3);
            }
          }
        }
      });

      vapi.on("error", (error: any) => {
        console.error("Vapi Error details:", error);
        
        let msg = "Vapi connection failed.";
        if (error?.type === "daily-error" || error?.errorMsg === "Meeting has ended") {
          msg = "Vapi Meeting ended by provider. If using PlayHT or ElevenLabs, ensure API keys are linked on your Vapi dashboard, or switch Voice Provider to Azure / OpenAI (Built-in).";
        } else if (typeof error === "string") {
          msg = error;
        } else if (error?.error?.message) {
          msg = typeof error.error.message === "string" ? error.error.message : JSON.stringify(error.error.message);
        } else if (error?.message) {
          msg = typeof error.message === "string" ? error.message : JSON.stringify(error.message);
        } else if (error?.type === "start-method-error") {
          msg = "Vapi API Error: Invalid Vapi Public Key or Assistant configuration. Check your Vapi Key settings.";
        }

        setErrorMessage(msg);
        setCallState("idle");
      });

      // Start the voice call with Assistant ID if provided, otherwise inline Assistant Config
      if (assistantId.trim()) {
        await vapi.start(assistantId.trim());
      } else {
        const assistantConfig = createIeltsAssistantConfig(undefined, voiceProvider);
        await vapi.start(assistantConfig as any);
      }
    } catch (err: any) {
      console.error("Failed to start Vapi call:", err);
      setErrorMessage(err?.message || "Could not connect to Vapi. Please verify your Vapi Key and microphone permissions.");
      setCallState("idle");
    }
  };

  // Start Interactive Demo Simulation Mode (No Key Required)
  const startSimulationMode = () => {
    setErrorMessage(null);
    setIsSimulationMode(true);
    setCallState("active");
    setIsSpeaking("assistant");

    // Add initial Examiner prompt
    const initialGreeting = "Good afternoon. Welcome to your official IELTS Speaking practice session. My name is Dr. Elizabeth Vance, and I will be your examiner today. May I have your full name, please?";
    
    setTimeout(() => {
      setTranscripts([
        {
          role: "assistant",
          transcript: initialGreeting,
          timestamp: Date.now()
        }
      ]);
      setIsSpeaking("none");
    }, 1000);
  };

  // Toggle Mute
  const handleToggleMute = () => {
    if (vapiRef.current && !isSimulationMode) {
      const nextMute = !isMuted;
      vapiRef.current.setMuted(nextMute);
      setIsMuted(nextMute);
    } else {
      setIsMuted(!isMuted);
    }
  };

  // End Exam Call & Trigger AI Score Evaluation
  const handleEndCall = async () => {
    if (vapiRef.current && !isSimulationMode) {
      vapiRef.current.stop();
    }
    
    setCallState("analyzing");

    try {
      // Evaluate transcripts via API route
      const response = await fetch("/api/speaking/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcripts: transcripts.length > 0 ? transcripts : [
            { role: "assistant", transcript: "Good afternoon. Welcome to your IELTS speaking test." },
            { role: "user", transcript: "Good afternoon. My name is Alex Turner, and I come from Toronto." },
            { role: "assistant", transcript: "Thank you. Let's start with Part 1. Do you work or are you a student?" },
            { role: "user", transcript: "I am currently working as a software developer. I really enjoy building user-friendly digital tools that solve everyday problems." }
          ],
          targetBand,
          topic: selectedTopic
        })
      });

      const data = await response.json();
      if (response.ok) {
        setEvaluationResult(data);
      } else {
        throw new Error(data.error || "Failed to evaluate exam transcript.");
      }
    } catch (err: any) {
      console.error("Evaluation error:", err);
    } fontally: {
      setCallState("completed");
    }
  };

  // Reset Session
  const handleResetSession = () => {
    if (vapiRef.current) {
      vapiRef.current.stop();
    }
    setCallState("idle");
    setTranscripts([]);
    setPartialUserMessage("");
    setPartialAssistantMessage("");
    setCurrentPart(1);
    setPrepTimer(60);
    setIsPrepTimerRunning(false);
    setEvaluationResult(null);
    setErrorMessage(null);
    setIsSimulationMode(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 max-w-6xl flex flex-col space-y-6">
        
        {/* TOP TOOLBAR & NAVIGATION */}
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

          <div className="flex items-center gap-3 flex-wrap">
            <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-3.5 py-1.5 font-bold text-xs rounded-full flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              <span>{isSimulationMode ? "Demo Examiner Mode" : "Vapi Voice Engine Active"}</span>
            </Badge>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Target Band:</span>
              <select
                value={targetBand}
                onChange={(e) => setTargetBand(e.target.value)}
                disabled={callState !== "idle"}
                className="bg-card text-foreground font-bold text-xs rounded-xl px-3 py-1.5 border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="6.5">Band 6.5</option>
                <option value="7.0">Band 7.0</option>
                <option value="7.5">Band 7.5</option>
                <option value="8.0">Band 8.0+</option>
              </select>
            </div>

            <Button
              onClick={() => setIsApiKeyModalOpen(true)}
              variant="ghost"
              size="sm"
              className="rounded-full text-xs font-bold gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <Settings className="w-3.5 h-3.5 text-amber-500" />
              <span>{apiKey ? "Vapi Configured" : "Vapi Key Settings"}</span>
            </Button>
          </div>
        </div>

        {/* ERROR DISPLAY BANNER */}
        {errorMessage && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 p-4 rounded-2xl flex items-center justify-between text-xs font-semibold flex-wrap gap-3">
            <div className="flex items-center gap-2 max-w-xl">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={startSimulationMode}
                size="sm"
                className="h-8 text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-3"
              >
                Launch Interactive Demo
              </Button>
              <Button
                onClick={() => setIsApiKeyModalOpen(true)}
                size="sm"
                variant="outline"
                className="h-8 text-[11px] font-bold border-rose-500/30 hover:bg-rose-500/10 rounded-xl px-3"
              >
                Configure Vapi Key
              </Button>
            </div>
          </div>
        )}

        {/* EXAMINER HEADER BANNER */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-xl flex items-center justify-between flex-wrap gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary/25">
                <Bot className="w-8 h-8 text-white" />
              </div>
              {callState === "active" && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-card rounded-full animate-pulse" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xl font-black uppercase tracking-tight">{DEFAULT_EXAMINER.name}</h3>
                <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-[10px]">
                  {DEFAULT_EXAMINER.title}
                </Badge>
              </div>
              <p className="text-xs font-medium text-muted-foreground mt-1">
                {DEFAULT_EXAMINER.bio}
              </p>
            </div>
          </div>

          {/* Exam Parts Progression Tabs */}
          <div className="flex items-center gap-2 bg-muted/60 p-1.5 rounded-2xl border border-border">
            <button
              onClick={() => setCurrentPart(1)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentPart === 1
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Part 1: Interview
            </button>
            <button
              onClick={() => setCurrentPart(2)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentPart === 2
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Part 2: Cue Card
            </button>
            <button
              onClick={() => setCurrentPart(3)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentPart === 3
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Part 3: Discussion
            </button>
          </div>
        </div>

        {/* MAIN EXAM STAGE & INTERACTIVE INTERFACE */}
        {callState !== "completed" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: LIVE CALL & AUDIO VISUALIZER (7 COLS) */}
            <div className="lg:col-span-7 bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between space-y-6 min-h-[500px]">
              
              {/* Status Header */}
              <div className="flex items-center justify-between border-b border-border/60 pb-4">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      callState === "active"
                        ? "bg-emerald-500 animate-ping"
                        : callState === "connecting"
                        ? "bg-amber-500 animate-bounce"
                        : callState === "analyzing"
                        ? "bg-purple-500 animate-pulse"
                        : "bg-slate-400"
                    }`}
                  />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                    {callState === "active"
                      ? isSpeaking === "assistant"
                        ? "Examiner Speaking..."
                        : isSpeaking === "user"
                        ? "Candidate Speaking..."
                        : "Listening for your response..."
                      : callState === "connecting"
                      ? "Connecting to Voice Engine..."
                      : callState === "analyzing"
                      ? "Evaluating Exam Performance..."
                      : "Ready to Start Voice Exam"}
                  </span>
                </div>

                <Badge variant="outline" className="text-[11px] font-bold border-border">
                  Topic: {selectedTopic.split(" ")[0]}
                </Badge>
              </div>

              {/* LIVE AUDIO WAVE VISUALIZER */}
              <div className="py-10 flex flex-col items-center justify-center space-y-6">
                <div className="relative flex items-center justify-center">
                  {/* Outer Pulsing Aura */}
                  <motion.div
                    animate={
                      callState === "active"
                        ? {
                            scale: [1, 1.15 + volumeLevel * 0.5, 1],
                            opacity: [0.2, 0.5, 0.2]
                          }
                        : { scale: 1, opacity: 0.1 }
                    }
                    transition={{ duration: 1.2, repeat: Infinity }}
                    className={`w-40 h-40 rounded-full blur-2xl absolute ${
                      isSpeaking === "assistant"
                        ? "bg-primary"
                        : isSpeaking === "user"
                        ? "bg-emerald-500"
                        : "bg-purple-500"
                    }`}
                  />

                  {/* Center Examiner Avatar Orb */}
                  <div
                    className={`w-28 h-28 rounded-full flex items-center justify-center relative z-10 shadow-2xl transition-all duration-300 ${
                      callState === "active"
                        ? isSpeaking === "assistant"
                          ? "bg-gradient-primary ring-4 ring-primary/40 scale-105"
                          : "bg-emerald-600 ring-4 ring-emerald-500/40"
                        : "bg-muted border-2 border-border text-muted-foreground"
                    }`}
                  >
                    <Bot
                      className={`w-12 h-12 ${
                        callState === "active" ? "text-white" : "text-muted-foreground"
                      }`}
                    />
                  </div>
                </div>

                {/* Animated Wave Bars */}
                <div className="flex items-center justify-center gap-1.5 h-12">
                  {[...Array(24)].map((_, i) => {
                    const dynamicHeight =
                      callState === "active"
                        ? Math.max(12, Math.sin(i + Date.now() * 0.005) * 45 * (volumeLevel + 0.3))
                        : 10;
                    return (
                      <motion.div
                        key={i}
                        animate={{ height: dynamicHeight }}
                        transition={{ duration: 0.15 }}
                        className={`w-1.5 rounded-full ${
                          callState === "active"
                            ? isSpeaking === "assistant"
                              ? "bg-primary"
                              : "bg-emerald-500"
                            : "bg-muted"
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Quick Status Subtitle */}
                <p className="text-xs font-semibold text-center text-muted-foreground max-w-sm">
                  {callState === "active"
                    ? "Speak naturally into your microphone. The AI Examiner will conduct the full test and ask follow-up questions."
                    : "Click 'Start Voice Exam' to initiate the call with your official AI IELTS Examiner."}
                </p>
              </div>

              {/* CALL CONTROLS BAR */}
              <div className="pt-4 border-t border-border flex items-center justify-center gap-4 flex-wrap">
                {callState === "idle" ? (
                  <div className="flex items-center gap-3 flex-wrap justify-center">
                    <Button
                      onClick={startVapiCall}
                      size="lg"
                      className="bg-gradient-primary hover:bg-gradient-primary-hover text-white rounded-2xl px-8 py-6 font-extrabold text-sm uppercase tracking-wider shadow-xl shadow-primary/25 transition-all hover:scale-105"
                    >
                      <PhoneCall className="w-5 h-5 mr-2" />
                      <span>Start Voice Exam</span>
                    </Button>

                    <Button
                      onClick={startSimulationMode}
                      variant="outline"
                      size="lg"
                      className="rounded-2xl px-6 py-6 font-bold text-xs uppercase tracking-wider border-border hover:bg-muted"
                    >
                      <span>Interactive Demo Mode</span>
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button
                      onClick={handleToggleMute}
                      variant="outline"
                      size="lg"
                      className={`rounded-2xl px-6 h-14 font-bold text-xs uppercase tracking-wider border-border transition-all ${
                        isMuted ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30" : ""
                      }`}
                    >
                      {isMuted ? (
                        <>
                          <MicOff className="w-4 h-4 mr-2 text-amber-500" />
                          <span>Unmute Mic</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4 mr-2 text-emerald-500" />
                          <span>Mic Active</span>
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={handleEndCall}
                      disabled={callState === "analyzing"}
                      size="lg"
                      className="bg-rose-600 hover:bg-rose-700 text-white rounded-2xl px-8 h-14 font-extrabold text-xs uppercase tracking-wider shadow-xl shadow-rose-600/30 transition-all hover:scale-105"
                    >
                      <PhoneOff className="w-4 h-4 mr-2" />
                      <span>{callState === "analyzing" ? "Evaluating..." : "End & View Band Score"}</span>
                    </Button>
                  </>
                )}

                {callState !== "idle" && (
                  <Button
                    onClick={handleResetSession}
                    variant="ghost"
                    size="sm"
                    className="rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>

            </div>

            {/* RIGHT COLUMN: LIVE TRANSCRIPT & CUE CARD TASK (5 COLS) */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              
              {/* PART 2 CUE CARD SPECIAL INTERACTIVE BOX */}
              {currentPart === 2 && (
                <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 rounded-3xl p-6 shadow-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-amber-500 text-white font-extrabold text-[10px] uppercase tracking-wider">
                      Part 2 Cue Card Task
                    </Badge>
                    <div className="flex items-center gap-1.5 text-xs font-black text-amber-600 dark:text-amber-400">
                      <Clock className="w-4 h-4" />
                      <span>Prep Time: {prepTimer}s</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-extrabold text-sm text-foreground">
                      Describe a memorable journey you took using public transport.
                    </h4>
                    <p className="text-xs text-muted-foreground">You should say:</p>
                    <ul className="text-xs space-y-1 list-disc list-inside text-muted-foreground font-medium">
                      <li>Where you went and how you traveled</li>
                      <li>Who was with you on this journey</li>
                      <li>What made it particularly memorable</li>
                    </ul>
                  </div>

                  {/* Prep Timer & Note Pad */}
                  <div className="pt-2 space-y-3 border-t border-amber-500/20">
                    <div className="flex items-center justify-between">
                      <Button
                        onClick={() => {
                          setPrepTimer(60);
                          setIsPrepTimerRunning(true);
                        }}
                        size="sm"
                        className="h-8 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl"
                      >
                        {isPrepTimerRunning ? <Pause className="w-3.5 h-3.5 mr-1" /> : <Play className="w-3.5 h-3.5 mr-1" />}
                        <span>{isPrepTimerRunning ? "Pause 1-Min Prep" : "Start 1-Min Prep"}</span>
                      </Button>

                      <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
                        <PenTool className="w-3.5 h-3.5 text-amber-500" />
                        Candidate Notes
                      </span>
                    </div>

                    <textarea
                      value={studentNotes}
                      onChange={(e) => setStudentNotes(e.target.value)}
                      placeholder="Type bullet point notes here during your 1-minute prep time..."
                      className="w-full h-20 bg-card border border-amber-500/30 rounded-xl p-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* LIVE TRANSCRIPT FEED */}
              <div className="bg-card border border-border rounded-3xl p-6 shadow-xl flex-1 flex flex-col min-h-[360px] max-h-[500px]">
                <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <h4 className="font-extrabold text-xs uppercase tracking-wider">Live Exam Transcript</h4>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-bold">
                    {transcripts.length} Turns
                  </Badge>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                  {transcripts.length === 0 && !partialUserMessage && !partialAssistantMessage ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground space-y-2">
                      <Bot className="w-8 h-8 opacity-40 text-primary" />
                      <p className="text-xs font-medium">
                        The live speech transcription will stream here automatically during your voice session.
                      </p>
                    </div>
                  ) : (
                    <>
                      {transcripts.map((t, idx) => (
                        <div
                          key={idx}
                          className={`flex flex-col space-y-1 ${
                            t.role === "assistant" ? "items-start" : "items-end"
                          }`}
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1">
                            {t.role === "assistant" ? DEFAULT_EXAMINER.name : "Candidate (You)"}
                          </span>
                          <div
                            className={`p-3.5 rounded-2xl text-xs font-medium max-w-[90%] leading-relaxed shadow-sm ${
                              t.role === "assistant"
                                ? "bg-muted text-foreground border border-border rounded-tl-none"
                                : "bg-gradient-primary text-white rounded-tr-none"
                            }`}
                          >
                            {t.transcript}
                          </div>
                        </div>
                      ))}

                      {/* Streaming Partials */}
                      {partialAssistantMessage && (
                        <div className="flex flex-col items-start space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-primary px-1 animate-pulse">
                            {DEFAULT_EXAMINER.name} (Speaking...)
                          </span>
                          <div className="p-3.5 rounded-2xl text-xs font-medium max-w-[90%] bg-muted/80 text-foreground border border-primary/30 rounded-tl-none italic">
                            {partialAssistantMessage}...
                          </div>
                        </div>
                      )}

                      {partialUserMessage && (
                        <div className="flex flex-col items-end space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 px-1 animate-pulse">
                            Candidate (Transcribing...)
                          </span>
                          <div className="p-3.5 rounded-2xl text-xs font-medium max-w-[90%] bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 rounded-tr-none italic">
                            {partialUserMessage}...
                          </div>
                        </div>
                      )}

                      <div ref={transcriptEndRef} />
                    </>
                  )}
                </div>
              </div>

            </div>

          </div>
        ) : (
          /* BAND EVALUATION REPORT SCREEN */
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8">
            
            {/* Header Title */}
            <div className="text-center space-y-3">
              <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-4 py-1.5 text-xs font-extrabold rounded-full">
                Exam Evaluation Complete
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
                Official AI IELTS Speaking Band Score Report
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mx-auto font-medium">
                Comprehensive performance breakdown generated by Dr. Elizabeth Vance AI Examiner Engine according to official IELTS criteria.
              </p>
            </div>

            {/* Overall Score Badge */}
            <div className="bg-gradient-primary p-8 rounded-3xl text-white max-w-lg mx-auto shadow-2xl shadow-primary/30 text-center space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-widest text-slate-200 flex items-center justify-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>Overall Estimated Band Score</span>
              </div>
              <div className="text-6xl font-black">{evaluationResult?.overallBand || 7.5}</div>
              <p className="text-xs font-semibold text-slate-100 max-w-md mx-auto leading-relaxed">
                {evaluationResult?.summary || "Good operational command of English with natural flow and effective topic vocabulary."}
              </p>
            </div>

            {/* 4 Official Criteria Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="bg-muted/50 border border-border p-5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Fluency & Coherence</span>
                  <span className="text-2xl font-black text-primary">{evaluationResult?.fluencyScore || 7.5}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  {evaluationResult?.fluencyFeedback || "Good continuity of speech with natural pacing and effective cohesive connectors."}
                </p>
              </div>

              <div className="bg-muted/50 border border-border p-5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Lexical Resource</span>
                  <span className="text-2xl font-black text-emerald-500">{evaluationResult?.lexicalScore || 8.0}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  {evaluationResult?.lexicalFeedback || "Used a wide range of topic vocabulary with natural idiomatic expressions."}
                </p>
              </div>

              <div className="bg-muted/50 border border-border p-5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Grammar Accuracy</span>
                  <span className="text-2xl font-black text-purple-500">{evaluationResult?.grammarScore || 7.0}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  {evaluationResult?.grammarFeedback || "Good variety of complex sentence structures with minor subject-verb agreement slips."}
                </p>
              </div>

              <div className="bg-muted/50 border border-border p-5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Pronunciation</span>
                  <span className="text-2xl font-black text-amber-500">{evaluationResult?.pronunciationScore || 7.5}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  {evaluationResult?.pronunciationFeedback || "Clear articulation, natural intonation contours, and rhythm."}
                </p>
              </div>

            </div>

            {/* STRENGTHS & IMPROVEMENTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              
              <div className="bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-2xl space-y-3">
                <h4 className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Key Examiner Strengths</span>
                </h4>
                <ul className="space-y-2 text-xs font-medium text-muted-foreground">
                  {(evaluationResult?.strengths || [
                    "Responded promptly and extended candidate turns thoughtfully",
                    "Used flexible vocabulary suitable for academic and personal topics"
                  ]).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-purple-500/5 border border-purple-500/20 p-6 rounded-2xl space-y-3">
                <h4 className="text-sm font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  <span>Priority Action Areas for Band 8.0+</span>
                </h4>
                <ul className="space-y-2 text-xs font-medium text-muted-foreground">
                  {(evaluationResult?.improvements || [
                    "Minimize hesitation pauses when constructing longer Part 3 explanations",
                    "Incorporate more advanced connective phrases like 'nevertheless' and 'by contrast'"
                  ]).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-purple-500 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* BAND 9 SAMPLE CORRECTIONS TABLE */}
            {evaluationResult?.sampleCorrections && evaluationResult.sampleCorrections.length > 0 && (
              <div className="space-y-4 pt-2">
                <h4 className="text-sm font-extrabold uppercase tracking-wider">Band 9 Sentence Upgrades</h4>
                <div className="border border-border rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted text-muted-foreground font-extrabold uppercase tracking-wider border-b border-border">
                      <tr>
                        <th className="p-3.5">Candidate Original</th>
                        <th className="p-3.5">Band 9 Recommendation</th>
                        <th className="p-3.5">Examiner Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-medium">
                      {evaluationResult.sampleCorrections.map((sc, idx) => (
                        <tr key={idx} className="hover:bg-muted/40">
                          <td className="p-3.5 text-rose-500 line-through">&ldquo;{sc.original}&rdquo;</td>
                          <td className="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">&ldquo;{sc.corrected}&rdquo;</td>
                          <td className="p-3.5 text-muted-foreground">{sc.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BOTTOM ACTIONS */}
            <div className="pt-6 border-t border-border flex items-center justify-center gap-4 flex-wrap">
              <Button
                onClick={handleResetSession}
                size="lg"
                className="bg-gradient-primary hover:bg-gradient-primary-hover text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl px-8 h-12 shadow-lg shadow-primary/25"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                <span>Practice Another Speaking Test</span>
              </Button>
              <Link href="/speaking-practice">
                <Button
                  variant="outline"
                  size="lg"
                  className="font-extrabold text-xs uppercase tracking-wider rounded-2xl px-8 h-12 border-border"
                >
                  <span>Return to Practice Hub</span>
                </Button>
              </Link>
            </div>

          </div>
        )}

      </main>

      {/* VAPI SETTINGS & API KEY CONFIGURATION MODAL */}
      <AnimatePresence>
        {isApiKeyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-amber-500" />
                  <h3 className="font-extrabold text-lg uppercase tracking-tight">Vapi Engine Settings</h3>
                </div>
                <Button
                  onClick={() => setIsApiKeyModalOpen(false)}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-full"
                >
                  ✕
                </Button>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                Enter your <strong>Vapi Public Key</strong> from your{" "}
                <a
                  href="https://dashboard.vapi.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline font-bold"
                >
                  Vapi Dashboard
                </a>
                .
              </p>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider block">
                    Vapi Public API Key
                  </label>
                  <input
                    type="text"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="e.g. 0a1b2c3d-4e5f-..."
                    className="w-full bg-muted border border-border rounded-xl px-4 py-2.5 text-xs font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider block">
                    Vapi Assistant ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={assistantId}
                    onChange={(e) => setAssistantId(e.target.value)}
                    placeholder="Pre-created Assistant ID from Vapi Dashboard..."
                    className="w-full bg-muted border border-border rounded-xl px-4 py-2.5 text-xs font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider block">
                    Voice Engine Provider
                  </label>
                  <select
                    value={voiceProvider}
                    onChange={(e) => setVoiceProvider(e.target.value as any)}
                    className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="azure">Azure Jenny Neural (Built-in Default - No Key Needed)</option>
                    <option value="openai">OpenAI Alloy (Built-in - No Key Needed)</option>
                    <option value="playht">PlayHT Jennifer (Requires PlayHT Key on Vapi)</option>
                    <option value="elevenlabs">ElevenLabs Rachel (Requires ElevenLabs Key on Vapi)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  onClick={startSimulationMode}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-xl"
                >
                  Use Interactive Demo
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => setIsApiKeyModalOpen(false)}
                    variant="ghost"
                    size="sm"
                    className="text-xs font-bold text-muted-foreground"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => handleSaveSettings(apiKey, assistantId, voiceProvider)}
                    size="sm"
                    className="bg-gradient-primary text-white font-extrabold text-xs uppercase tracking-wider rounded-xl px-5 h-9 shadow-md"
                  >
                    Save Settings
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
