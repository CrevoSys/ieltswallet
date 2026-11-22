"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  SkipForward,
  ArrowLeft,
  PhoneOff,
  Clock,
  RotateCcw,
  Loader2,
  User,
  Send
} from "lucide-react";
import { CANDIDATE_PROFILES, IELTS_CUE_CARDS, ChatMessage } from "../data";

// Turn a getUserMedia error into something the user can act on
function describeMediaError(err: unknown): { title: string; hint: string } {
  const name = err instanceof DOMException ? err.name : "";
  const message = err instanceof Error ? err.message : "";
  if (name === "InsecureContext") {
    return {
      title: "Camera needs a secure connection",
      hint: "Browsers only allow the camera on https:// or http://localhost. Open the site that way and try again.",
    };
  }
  if (name === "NotAllowedError" && /system/i.test(message)) {
    return {
      title: "Your computer is blocking the camera",
      hint: "Allow your browser to use the camera and microphone in System Settings → Privacy & Security → Camera / Microphone, restart the browser, then try again.",
    };
  }
  if (name === "NotAllowedError" || name === "SecurityError") {
    return {
      title: "Camera access is blocked",
      hint: "Click the camera or lock icon next to the address bar, set Camera and Microphone to Allow, then try again.",
    };
  }
  if (name === "NotReadableError" || name === "AbortError") {
    return {
      title: "Camera is busy",
      hint: "Another app or tab (Zoom, FaceTime, Meet…) is using your camera or microphone. Close it and try again.",
    };
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return {
      title: "No camera or microphone found",
      hint: "Connect a camera and microphone, then try again.",
    };
  }
  return { title: "Couldn't start your camera", hint: message || "Something went wrong. Please try again." };
}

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
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [mediaPermission, setMediaPermission] = useState<"prompt" | "granted" | "denied" | "skipped">("prompt");
  const [mediaError, setMediaError] = useState<{ title: string; hint: string } | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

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

  // Skip our prompt if the browser already has camera access for this site
  useEffect(() => {
    navigator.permissions
      ?.query({ name: "camera" as PermissionName })
      .then((status) => {
        if (status.state === "granted") setMediaPermission("granted");
      })
      .catch(() => {
        // Some browsers (Firefox) can't query camera permission; keep our prompt
      });
  }, []);

  // Handle local camera stream (only after the user agreed in our prompt)
  useEffect(() => {
    if (!isVideoOn || mediaPermission !== "granted") return;
    if (!navigator.mediaDevices) {
      setMediaError(describeMediaError(new DOMException("", "InsecureContext")));
      setMediaPermission("denied");
      return;
    }
    let cancelled = false;
    let active: MediaStream | null = null;
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        active = stream;
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("getUserMedia failed:", err);
        setMediaError(describeMediaError(err));
        setMediaPermission("denied");
      });
    // Release the camera when it's toggled off or the page is left
    return () => {
      cancelled = true;
      active?.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
    };
  }, [isVideoOn, mediaPermission]);

  // Mute button actually mutes the local mic track
  useEffect(() => {
    localStream?.getAudioTracks().forEach((t) => (t.enabled = isMicOn));
  }, [isMicOn, localStream]);

  // Keep chat pinned to the latest message
  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatMessages]);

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

  const isConnected = matchStatus === "connected";
  const hasMedia = mediaPermission === "granted";
  const micOn = hasMedia && isMicOn;
  const camOn = hasMedia && isVideoOn;
  const quickReplies = ["Ready to start Part 2!", "Your turn to speak!", "Great fluency! 👍"];
  const controlBtn =
    "h-11 w-11 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60";

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link
          href="/speaking-practice"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Practice Hub
        </Link>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            1,240 online
          </span>
          <span className="h-3 w-px bg-border" />
          <span>Target band {targetBandFilter}</span>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4">
        {/* Left: stage + cue card */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* Video stage */}
          <div className="relative aspect-video lg:aspect-auto lg:flex-1 lg:min-h-[420px] rounded-2xl overflow-hidden bg-zinc-950 flex items-center justify-center">
            {/* Status pill */}
            <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 rounded-full bg-black/50 backdrop-blur px-3 py-1.5 text-xs font-medium text-white">
              {isConnected ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {currentPartner.name} · {currentPartner.country}
                </>
              ) : (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
                  Searching · {searchSeconds}s
                </>
              )}
            </div>

            {isConnected ? (
              <div className="flex flex-col items-center gap-3 text-center">
                <div
                  className={`w-24 h-24 rounded-full ${currentPartner.avatarBg} flex items-center justify-center ring-4 ring-white/10`}
                >
                  <User className="w-11 h-11 text-white" />
                </div>
                <div>
                  <div className="text-base font-semibold text-white">{currentPartner.name}</div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Target band {currentPartner.targetBand}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center px-6">
                <Loader2 className="w-8 h-8 text-zinc-500 animate-spin motion-reduce:animate-none" />
                <div>
                  <div className="text-base font-semibold text-white">Finding a partner</div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Matching test takers aiming for band {targetBandFilter}
                  </div>
                </div>
              </div>
            )}

            {/* Self view */}
            <div className="absolute top-4 right-4 z-20 w-28 sm:w-44 aspect-video rounded-xl overflow-hidden bg-zinc-800 ring-1 ring-white/10 flex items-center justify-center">
              {camOn ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />
              ) : (
                <VideoOff className="w-5 h-5 text-zinc-500" />
              )}
              <div className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white">
                {!micOn && <MicOff className="w-3 h-3 text-rose-400" />}
                You
              </div>
            </div>

            {/* Camera & mic permission prompt */}
            {(mediaPermission === "prompt" || mediaPermission === "denied") && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-6">
                <div
                  role="dialog"
                  aria-labelledby="media-permission-title"
                  className="w-full max-w-sm rounded-2xl bg-card border border-border p-6 text-center shadow-xl"
                >
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Video className="w-6 h-6" />
                  </div>
                  <h2 id="media-permission-title" className="mt-4 text-base font-semibold text-foreground">
                    {mediaPermission === "denied" ? mediaError?.title ?? "Camera access is blocked" : "Allow camera and microphone?"}
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {mediaPermission === "denied"
                      ? mediaError?.hint
                      : "Your partner needs to see and hear you to practise speaking. You can turn them off at any time."}
                  </p>
                  <div className="mt-5 flex flex-col gap-2">
                    <Button
                      // Re-setting "granted" re-runs the stream effect, which triggers the browser prompt
                      onClick={() => {
                        setIsVideoOn(true);
                        setIsMicOn(true);
                        setMediaPermission("granted");
                      }}
                      className="h-10 rounded-full"
                    >
                      {mediaPermission === "denied" ? "Try again" : "Allow camera & mic"}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setMediaPermission("skipped")}
                      className="h-10 rounded-full text-muted-foreground"
                    >
                      Continue without
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Call controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-full bg-black/50 backdrop-blur p-1.5">
              <button
                onClick={() => (hasMedia ? setIsMicOn(!isMicOn) : setMediaPermission("prompt"))}
                aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
                aria-pressed={!micOn}
                className={`${controlBtn} ${micOn ? "bg-white/10 hover:bg-white/20 text-white" : "bg-rose-500 hover:bg-rose-600 text-white"}`}
              >
                {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
              <button
                onClick={() => (hasMedia ? setIsVideoOn(!isVideoOn) : setMediaPermission("prompt"))}
                aria-label={camOn ? "Turn camera off" : "Turn camera on"}
                aria-pressed={!camOn}
                className={`${controlBtn} ${camOn ? "bg-white/10 hover:bg-white/20 text-white" : "bg-rose-500 hover:bg-rose-600 text-white"}`}
              >
                {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
              <button
                onClick={handleNextMatch}
                disabled={!isConnected}
                className="h-11 px-4 rounded-full inline-flex items-center gap-2 bg-white text-zinc-900 text-sm font-semibold hover:bg-zinc-200 disabled:opacity-50 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
                Next
              </button>
              <Link
                href="/speaking-practice"
                aria-label="Leave match"
                className={`${controlBtn} bg-rose-500 hover:bg-rose-600 text-white`}
              >
                <PhoneOff className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Cue card */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <div className="text-xs font-medium text-primary">{currentCard.part}</div>
                <h2 className="text-base font-semibold text-foreground mt-1">{currentCard.title}</h2>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  onClick={() => {
                    setPrepTimer(60);
                    setIsPrepTimerRunning(true);
                  }}
                  size="sm"
                  variant="ghost"
                  className="h-8 gap-1.5 text-xs tabular-nums"
                >
                  <Clock className="w-3.5 h-3.5" />
                  {isPrepTimerRunning ? `${prepTimer}s` : "Prep 1 min"}
                </Button>
                <Button
                  onClick={() => setSelectedTopicIndex((prev) => (prev + 1) % IELTS_CUE_CARDS.length)}
                  size="sm"
                  variant="ghost"
                  className="h-8 gap-1.5 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  New card
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">You should say:</p>
            <ul className="mt-2 space-y-1.5 text-sm text-foreground/80">
              {currentCard.prompts.map((p, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="mt-2 w-1 h-1 rounded-full bg-muted-foreground shrink-0" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: chat */}
        <div className="rounded-2xl border border-border bg-card flex flex-col min-h-[420px] lg:max-h-[calc(100vh-10rem)]">
          <div className="px-4 py-3 border-b border-border text-sm font-semibold">Chat</div>

          <div ref={chatScrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 no-scrollbar">
            {chatMessages.map((msg) =>
              msg.sender === "system" ? (
                <p key={msg.id} className="text-center text-[11px] text-muted-foreground px-4">
                  {msg.text}
                </p>
              ) : (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-1 ${msg.sender === "you" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                      msg.sender === "you"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted text-foreground rounded-bl-md"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-muted-foreground px-1">{msg.timestamp}</span>
                </div>
              )
            )}
          </div>

          <div className="p-3 border-t border-border space-y-2">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  onClick={() => setInputMessage(reply)}
                  className="text-xs px-2.5 py-1 rounded-full border border-border text-muted-foreground hover:text-foreground hover:bg-muted whitespace-nowrap transition-colors"
                >
                  {reply}
                </button>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Message"
                aria-label="Chat message"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 min-w-0 bg-muted text-foreground text-sm px-3.5 h-10 rounded-full focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                disabled={!inputMessage.trim()}
                className="h-10 w-10 rounded-full shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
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
      <main className="flex-1 container mx-auto px-4 py-6 max-w-7xl flex flex-col">
        <Suspense fallback={
          <div className="flex-1 flex items-center justify-center p-12 text-center text-muted-foreground text-sm">
            Loading…
          </div>
        }>
          <RealtimeContent />
        </Suspense>
      </main>
    </div>
  );
}
