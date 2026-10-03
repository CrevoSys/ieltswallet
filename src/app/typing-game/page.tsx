"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gamepad2,
  Trophy,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Heart,
  Zap,
  Target,
  Award,
  Flame,
  ArrowLeft,
  Crown,
  ShieldAlert,
  Keyboard as KeyboardIcon,
  Pause,
  Maximize,
  Minimize
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { SemiCircle, FlowerShape } from "@/components/ui/DecorativeShapes";

// Word & Character datasets for different modes
const SINGLE_LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

const IELTS_ACADEMIC_WORDS = [
  "academic", "analysis", "approach", "authority", "benefit", "concept",
  "consistent", "constitutional", "context", "contract", "create", "data",
  "definition", "derived", "distribution", "economic", "environment", "established",
  "evidence", "export", "factors", "financial", "formula", "function",
  "identified", "income", "indicate", "individual", "interpretation", "involved",
  "issues", "judgment", "legal", "major", "method", "occur",
  "percent", "period", "policy", "principle", "procedure", "process",
  "required", "research", "response", "role", "section", "significant",
  "similar", "source", "specific", "structure", "theory", "variables",
  "fluency", "cohesion", "lexical", "grammar", "task", "achievement",
  "listening", "reading", "writing", "speaking", "candidate", "examiner"
];

const EASY_WORDS = [
  "book", "desk", "read", "test", "band", "task", "exam", "word",
  "time", "plan", "goal", "pass", "card", "note", "type", "play",
  "fast", "mind", "learn", "study", "score", "skill", "high", "easy"
];

const KEYBOARD_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"]
];

interface Bubble {
  id: string;
  word: string;
  x: number; // Percentage X position (5% to 85%)
  y: number; // Pixel Y position
  speed: number; // Pixels per frame
  color: {
    bg: string;
    border: string;
    shadow: string;
    text: string;
  };
  size: number; // Bubble diameter in px
  typedChars: number; // Characters matched so far
}

const CLEAN_BUBBLE_PALETTES = [
  {
    bg: "from-sky-500/20 via-blue-500/15 to-indigo-500/25",
    border: "border-sky-400/60",
    shadow: "shadow-[0_0_20px_rgba(56,189,248,0.25)]",
    text: "text-sky-100",
  },
  {
    bg: "from-emerald-500/20 via-teal-500/15 to-cyan-500/25",
    border: "border-emerald-400/60",
    shadow: "shadow-[0_0_20px_rgba(52,211,153,0.25)]",
    text: "text-emerald-100",
  },
  {
    bg: "from-purple-500/20 via-violet-500/15 to-indigo-500/25",
    border: "border-purple-400/60",
    shadow: "shadow-[0_0_20px_rgba(192,132,252,0.25)]",
    text: "text-purple-100",
  },
  {
    bg: "from-amber-500/20 via-orange-500/15 to-yellow-500/25",
    border: "border-amber-400/60",
    shadow: "shadow-[0_0_20px_rgba(251,191,36,0.25)]",
    text: "text-amber-100",
  },
];

export default function BubbleTypingGamePage() {
  // Game Configuration State
  const [gameState, setGameState] = useState<"idle" | "playing" | "paused" | "gameover">("idle");
  const [mode, setMode] = useState<"letters" | "easy" | "ielts">("ielts");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Live Gameplay State
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(5);
  const [wordsPopped, setWordsPopped] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  // Time & WPM Tracking
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);

  // Visual Pop Score Floaters
  const [popEffects, setPopEffects] = useState<Array<{ id: number; x: number; y: number; text: string }>>([]);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);
  const activeInputWordIdRef = useRef<string | null>(null);

  // Level Progression Calculation
  const currentLevel = Math.floor(score / 400) + 1;

  // Native Browser Fullscreen Toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Load High Score from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem("ielts_bubble_typing_highscore");
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  // Audio Synthesizer for clean pop sound FX
  const playPopSound = useCallback((baseFreq = 600, comboMultiplier = 1) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const targetFreq = baseFreq + Math.min(300, comboMultiplier * 25);
      osc.type = "sine";
      osc.frequency.setValueAtTime(targetFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {
      // Audio errors handled silently
    }
  }, [soundEnabled]);

  // Spawn Bubble Helper
  const spawnBubble = useCallback(() => {
    let wordList = IELTS_ACADEMIC_WORDS;
    if (mode === "letters") wordList = SINGLE_LETTERS;
    if (mode === "easy") wordList = EASY_WORDS;

    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
    const styleScheme = CLEAN_BUBBLE_PALETTES[Math.floor(Math.random() * CLEAN_BUBBLE_PALETTES.length)];

    const size = Math.max(75, Math.min(145, randomWord.length * 13 + 45));
    const randomX = Math.floor(Math.random() * 80) + 5; // 5% to 85% width

    const baseSpeed = mode === "letters" ? 1.3 : mode === "easy" ? 0.9 : 0.75;
    const speed = baseSpeed + (currentLevel - 1) * 0.12;

    const newBubble: Bubble = {
      id: Math.random().toString(36).substring(2, 9),
      word: randomWord,
      x: randomX,
      y: 0,
      speed,
      color: styleScheme,
      size,
      typedChars: 0,
    };

    setBubbles((prev) => [...prev, newBubble]);
  }, [mode, currentLevel]);

  // Start Game Handler
  const startGame = () => {
    setBubbles([]);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLives(5);
    setWordsPopped(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setWpm(0);
    setStartTime(Date.now());
    activeInputWordIdRef.current = null;
    setGameState("playing");
  };

  // Game Loop - Movement & Bottom Boundary Collision Check
  useEffect(() => {
    if (gameState !== "playing") return;

    const gameAreaHeight = gameAreaRef.current?.clientHeight || 600;

    const updateBubbles = () => {
      setBubbles((prevBubbles) => {
        const nextBubbles: Bubble[] = [];
        let missedCount = 0;

        for (const b of prevBubbles) {
          const newY = b.y + b.speed;
          if (newY >= gameAreaHeight - b.size / 2 - 35) {
            missedCount++;
            if (activeInputWordIdRef.current === b.id) {
              activeInputWordIdRef.current = null;
            }
          } else {
            nextBubbles.push({ ...b, y: newY });
          }
        }

        if (missedCount > 0) {
          setLives((l) => {
            const nextLives = l - missedCount;
            if (nextLives <= 0) {
              setGameState("gameover");
            }
            return Math.max(0, nextLives);
          });
          setCombo(0);
        }

        return nextBubbles;
      });

      animFrameRef.current = requestAnimationFrame(updateBubbles);
    };

    animFrameRef.current = requestAnimationFrame(updateBubbles);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState]);

  // Spawning Interval
  useEffect(() => {
    if (gameState !== "playing") return;

    const baseInterval = mode === "letters" ? 1300 : mode === "easy" ? 2100 : 2600;
    const spawnIntervalMs = Math.max(900, baseInterval - (currentLevel - 1) * 140);

    spawnTimerRef.current = setInterval(() => {
      spawnBubble();
    }, spawnIntervalMs);

    spawnBubble();

    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [gameState, mode, currentLevel, spawnBubble]);

  // WPM Calculator
  useEffect(() => {
    if (gameState !== "playing" || !startTime) return;

    const interval = setInterval(() => {
      const elapsedMinutes = (Date.now() - startTime) / 60000;
      if (elapsedMinutes > 0) {
        const calculatedWpm = Math.round((correctKeystrokes / 5) / elapsedMinutes);
        setWpm(calculatedWpm);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, startTime, correctKeystrokes]);

  // Keyboard Typing Event Handler
  useEffect(() => {
    if (gameState !== "playing") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;

      if (key === "Escape") {
        setGameState("paused");
        return;
      }

      if (key.length !== 1 || !/[a-zA-Z]/.test(key)) return;

      const lowerKey = key.toLowerCase();
      setActiveKey(lowerKey);
      setTimeout(() => setActiveKey(null), 120);

      setTotalKeystrokes((prev) => prev + 1);

      setBubbles((prevBubbles) => {
        let matchedIndex = -1;
        const targetId = activeInputWordIdRef.current;

        if (!targetId) {
          let lowestY = -1;
          for (let i = 0; i < prevBubbles.length; i++) {
            const b = prevBubbles[i];
            if (b.word[0].toLowerCase() === lowerKey && b.y > lowestY) {
              lowestY = b.y;
              matchedIndex = i;
            }
          }
        } else {
          matchedIndex = prevBubbles.findIndex((b) => b.id === targetId);
        }

        if (matchedIndex === -1) {
          activeInputWordIdRef.current = null;
          setCombo(0);
          return prevBubbles;
        }

        const targetBubble = prevBubbles[matchedIndex];
        const nextChar = targetBubble.word[targetBubble.typedChars].toLowerCase();

        if (lowerKey === nextChar) {
          setCorrectKeystrokes((c) => c + 1);
          const nextTypedCount = targetBubble.typedChars + 1;

          if (nextTypedCount >= targetBubble.word.length) {
            playPopSound(750, combo);
            activeInputWordIdRef.current = null;

            const scoreEarned = targetBubble.word.length * 12 * (combo + 1);
            setScore((s) => s + scoreEarned);
            setWordsPopped((w) => w + 1);
            setCombo((c) => {
              const newCombo = c + 1;
              setMaxCombo((mc) => Math.max(mc, newCombo));
              return newCombo;
            });

            setPopEffects((prev) => [
              ...prev,
              {
                id: Date.now(),
                x: targetBubble.x,
                y: targetBubble.y,
                text: `+${scoreEarned}`,
              },
            ]);

            return prevBubbles.filter((b) => b.id !== targetBubble.id);
          } else {
            playPopSound(420, combo);
            activeInputWordIdRef.current = targetBubble.id;
            const updated = [...prevBubbles];
            updated[matchedIndex] = {
              ...targetBubble,
              typedChars: nextTypedCount,
            };
            return updated;
          }
        } else {
          activeInputWordIdRef.current = null;
          setCombo(0);
          return prevBubbles;
        }
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, combo, playPopSound]);

  // Update High Score
  useEffect(() => {
    if (gameState === "gameover") {
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem("ielts_bubble_typing_highscore", score.toString());
      }
    }
  }, [gameState, score, highScore]);

  const accuracy = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;

  // Rank evaluation
  const getRankBadge = () => {
    if (score >= 1800 || wpm >= 55) return { title: "Band 9.0 Typing Master", icon: Crown, color: "text-amber-400 bg-amber-500/10 border-amber-500/30" };
    if (score >= 900 || wpm >= 40) return { title: "Band 8.0 Speedster", icon: Zap, color: "text-purple-400 bg-purple-500/10 border-purple-500/30" };
    if (score >= 450 || wpm >= 25) return { title: "Band 7.0 Keyboard Pro", icon: Award, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30" };
    return { title: "Band 6.0 Typing Trainee", icon: Target, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" };
  };

  const rank = getRankBadge();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 relative overflow-hidden">
      <Navbar />

      {/* Soft Ambient Background Elements */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[750px] h-[750px] bg-gradient-to-tr from-sky-500/10 via-indigo-500/10 to-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
      <SemiCircle className="absolute top-0 right-0 w-[500px] h-[500px] opacity-[0.04] -mr-32 -mt-32 text-primary pointer-events-none" />
      <FlowerShape className="absolute bottom-0 left-0 w-[50rem] h-[50rem] opacity-[0.04] -ml-48 -mb-48 text-primary pointer-events-none" />

      {/* FULL-SCREEN CONTAINER */}
      <main className="flex-1 pt-20 pb-8 px-4 md:px-8 relative z-10 flex flex-col justify-center items-center w-full min-h-[calc(100vh-5rem)]">
        <div className="w-full mx-auto space-y-6 flex-1 flex flex-col justify-center">

          {/* MAIN START MENU - WIDE & SPACIOUS */}
          {gameState === "idle" && (
            <Card className="p-8 md:p-14 rounded-[40px] bg-card/80 backdrop-blur-xl border border-border/80 shadow-2xl text-center w-full max-w-4xl mx-auto space-y-10 relative overflow-hidden my-auto">

              <div className="space-y-3">
                <Badge className="bg-primary/10 text-primary border border-primary/20 px-4 py-1.5 font-bold text-xs rounded-full">
                  Touch Typing Master
                </Badge>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight">Select Game Mode</h2>
                <p className="text-muted-foreground text-sm font-medium max-w-lg mx-auto leading-relaxed">
                  Type falling bubbles to boost your typing speed, finger dexterity, and IELTS vocabulary memory.
                </p>
              </div>

              {/* Mode Selection Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
                <button
                  onClick={() => setMode("letters")}
                  className={cn(
                    "p-6 rounded-3xl border-2 transition-all flex flex-col justify-between space-y-4 group",
                    mode === "letters"
                      ? "border-sky-500 bg-sky-500/10 shadow-xl shadow-sky-500/10"
                      : "border-border/80 hover:border-sky-500/40 bg-card"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-sky-500/20 text-sky-400">
                      Beginner
                    </span>
                    <KeyboardIcon className="w-5 h-5 text-sky-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground group-hover:text-sky-400 transition-colors">Single Letters</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Single keys (A-Z) for finger placement.</p>
                  </div>
                </button>

                <button
                  onClick={() => setMode("easy")}
                  className={cn(
                    "p-6 rounded-3xl border-2 transition-all flex flex-col justify-between space-y-4 group",
                    mode === "easy"
                      ? "border-emerald-500 bg-emerald-500/10 shadow-xl shadow-emerald-500/10"
                      : "border-border/80 hover:border-emerald-500/40 bg-card"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                      Medium
                    </span>
                    <Zap className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground group-hover:text-emerald-400 transition-colors">Short Words</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">3–4 letter words for typing rhythm.</p>
                  </div>
                </button>

                <button
                  onClick={() => setMode("ielts")}
                  className={cn(
                    "p-6 rounded-3xl border-2 transition-all flex flex-col justify-between space-y-4 group",
                    mode === "ielts"
                      ? "border-purple-500 bg-purple-500/10 shadow-xl shadow-purple-500/10"
                      : "border-border/80 hover:border-purple-500/40 bg-card"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-purple-500/20 text-purple-400">
                      Academic
                    </span>
                    <Crown className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground group-hover:text-purple-400 transition-colors">IELTS Academic</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Academic exam vocabulary terms.</p>
                  </div>
                </button>
              </div>

              <Button
                onClick={startGame}
                className="w-full h-16 rounded-2xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-black text-base uppercase tracking-wider shadow-xl shadow-primary/25 transition-transform active:scale-95"
              >
                <Play className="w-5 h-5 mr-2 fill-white" /> Start Game
              </Button>
            </Card>
          )}

          {/* ACTIVE GAMEPLAY ARENA - FULL SCREEN EXPANDED */}
          {(gameState === "playing" || gameState === "paused" || gameState === "gameover") && (
            <div className="space-y-4 w-full flex-1 flex flex-col">

              {/* CLEAN HUD PANEL */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full">
                <Card className="p-3.5 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-sm">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Score</span>
                  <span className="text-xl font-black text-primary tabular-nums">{score}</span>
                </Card>

                <Card className="p-3.5 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-sm">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Lives</span>
                  <div className="flex gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Heart
                        key={i}
                        className={cn(
                          "w-4 h-4 transition-all",
                          i < lives ? "text-red-500 fill-red-500" : "text-muted-foreground/20"
                        )}
                      />
                    ))}
                  </div>
                </Card>

                <Card className="p-3.5 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-sm">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Combo</span>
                  <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 font-black text-xs px-2.5 py-0.5">
                    <Flame className="w-3.5 h-3.5 mr-1 fill-amber-500" /> {combo}x
                  </Badge>
                </Card>

                <Card className="p-3.5 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-sm">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Speed</span>
                  <span className="text-xl font-black text-foreground tabular-nums">{wpm} WPM</span>
                </Card>

                <Card className="p-3.5 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-sm col-span-2 sm:col-span-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Accuracy</span>
                  <span className="text-xl font-black text-emerald-500 tabular-nums">{accuracy}%</span>
                </Card>
              </div>

              {/* GAME STAGE CANVAS - FULL HEIGHT */}
              <div
                ref={gameAreaRef}
                className="relative w-full h-[calc(100vh-15rem)] min-h-[580px] rounded-[40px] bg-slate-950/95 backdrop-blur-2xl border border-slate-800 shadow-2xl overflow-hidden cursor-crosshair select-none flex flex-col justify-between"
              >
                {/* Clean Subtle Grid Pattern */}
                <div className="absolute inset-0 bg-[radial-gradient(#334155_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-35 pointer-events-none" />

                {/* Floating Bubbles */}
                <div className="relative w-full flex-1">
                  {bubbles.map((b) => {
                    const isActiveTarget = activeInputWordIdRef.current === b.id;
                    const typedPart = b.word.slice(0, b.typedChars);
                    const remainingPart = b.word.slice(b.typedChars);

                    return (
                      <motion.div
                        key={b.id}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        style={{
                          left: `${b.x}%`,
                          top: `${b.y}px`,
                          width: `${b.size}px`,
                          height: `${b.size}px`,
                        }}
                        className={cn(
                          "absolute rounded-full flex items-center justify-center border bg-gradient-to-br backdrop-blur-lg shadow-md transition-shadow duration-150 transform -translate-x-1/2",
                          b.color.bg,
                          b.color.border,
                          b.color.shadow,
                          isActiveTarget && "ring-2 ring-primary ring-offset-2 ring-offset-slate-950 scale-105"
                        )}
                      >
                        <div className="text-center font-bold tracking-wider px-2">
                          <span className="text-emerald-400 underline decoration-2 underline-offset-2 font-black">
                            {typedPart}
                          </span>
                          <span className={cn(b.color.text)}>
                            {remainingPart}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Pop Score Floaters */}
                  <AnimatePresence>
                    {popEffects.map((eff) => (
                      <motion.div
                        key={eff.id}
                        initial={{ opacity: 1, y: eff.y, scale: 0.9 }}
                        animate={{ opacity: 0, y: eff.y - 35, scale: 1.2 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7 }}
                        style={{ left: `${eff.x}%` }}
                        className="absolute font-black text-amber-400 text-xl pointer-events-none drop-shadow-sm"
                      >
                        {eff.text}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* CLEAN VIRTUAL KEYBOARD GUIDANCE OVERLAY */}
                <div className="relative z-20 bg-slate-900/50 backdrop-blur-md border-t border-slate-800/60 p-3 flex flex-col items-center gap-1.5 pointer-events-none">
                  {KEYBOARD_ROWS.map((row, rIdx) => (
                    <div key={rIdx} className="flex gap-1.5 justify-center">
                      {row.map((k) => {
                        const isKeyPressed = activeKey === k;
                        return (
                          <div
                            key={k}
                            className={cn(
                              "w-8 h-8 rounded-lg border flex items-center justify-center font-bold text-xs uppercase transition-all duration-100",
                              isKeyPressed
                                ? "bg-primary text-white border-primary shadow-sm scale-110"
                                : "bg-slate-800/60 border-slate-700/50 text-slate-400"
                            )}
                          >
                            {k}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* PAUSED OVERLAY */}
                {gameState === "paused" && (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6 z-50">
                    <div className="text-center space-y-4 max-w-xs">
                      <h3 className="text-2xl font-black text-white">Game Paused</h3>
                      <div className="flex gap-3">
                        <Button
                          onClick={() => setGameState("playing")}
                          className="flex-1 h-12 rounded-xl bg-gradient-primary text-white font-bold text-xs"
                        >
                          <Play className="w-4 h-4 mr-1 fill-white" /> Resume
                        </Button>
                        <Button
                          onClick={() => setGameState("idle")}
                          variant="outline"
                          className="h-12 border-slate-700 text-white font-bold text-xs rounded-xl"
                        >
                          Quit
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* GAME OVER OVERLAY */}
                {gameState === "gameover" && (
                  <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-6 z-50">
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-center space-y-5 max-w-sm w-full"
                    >
                      <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 mx-auto flex items-center justify-center shadow-lg">
                        <ShieldAlert className="w-8 h-8" />
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-2xl font-black uppercase tracking-tight text-white">Game Over</h2>
                        <Badge className={cn("px-3 py-1 rounded-full font-bold text-xs border inline-flex items-center gap-1.5", rank.color)}>
                          <rank.icon className="w-3.5 h-3.5" />
                          <span>{rank.title}</span>
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 text-left text-xs">
                        <div>
                          <p className="text-[10px] font-bold uppercase text-slate-400">Score</p>
                          <p className="text-xl font-black text-primary">{score}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-slate-400">Speed</p>
                          <p className="text-xl font-black text-white">{wpm} WPM</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-slate-400">Accuracy</p>
                          <p className="text-xl font-black text-emerald-400">{accuracy}%</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-slate-400">Max Combo</p>
                          <p className="text-xl font-black text-amber-400">{maxCombo}x</p>
                        </div>
                      </div>

                      <div className="flex gap-2.5">
                        <Button
                          onClick={startGame}
                          className="flex-1 h-12 rounded-xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-primary/20"
                        >
                          <RotateCcw className="w-4 h-4 mr-1.5" /> Play Again
                        </Button>
                        <Button
                          onClick={() => setGameState("idle")}
                          variant="outline"
                          className="h-12 px-5 rounded-xl border-slate-700 text-white font-bold text-xs"
                        >
                          Menu
                        </Button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
