"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { 
  ChevronLeft, 
  Headphones, 
  Pause, 
  Play, 
  RotateCcw, 
  Volume2, 
  CheckCircle,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SemiCircle, FlowerShape, SmallFlowerShape } from "@/components/practice/BackgroundShapes";
import { listeningTestData } from "@/lib/practice-data";
import { cn } from "@/lib/utils";

export default function PracticeRoomPage() {
  const params = useParams();
  const resourceId = params.resource as string;
  const moduleId = params.module as string;
  const bookParam = params.book as string;
  const bookId = bookParam.replace("book", "");

  const [isPlaying, setIsPlaying] = useState(false);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});

  const handleAnswerChange = (qId: number, val: string) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle />
      <FlowerShape />

      <main className="pt-28 pb-20 px-4 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-10">
              <Link
                href={`/practice/${resourceId}/${moduleId}`}
                className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-6 group"
              >
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Books
              </Link>

              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-[32px] bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary/20">
                   {moduleId === 'listening' ? <Headphones className="w-10 h-10 text-white" /> : <Sparkles className="w-10 h-10 text-white" />}
                </div>
                <div>
                  <Badge className="bg-primary/10 text-primary border-none mb-1">
                    Book {bookId} • Test 1
                  </Badge>
                  <h2 className="text-4xl font-black text-foreground tracking-tight">{moduleId.charAt(0).toUpperCase() + moduleId.slice(1)} Practice</h2>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Left Column: Player & Parts */}
              <div className="lg:col-span-8 space-y-10">
                {moduleId === 'listening' && (
                  <Card className="p-8 rounded-[48px] bg-card border-none shadow-[0_24px_48px_-12px_rgba(0,0,0,0.05)] overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                      <Volume2 size={120} />
                    </div>
                    
                    <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                      <Button 
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-24 h-24 rounded-full bg-gradient-primary hover:scale-105 transition-all shadow-xl shadow-primary/30 flex items-center justify-center"
                      >
                        {isPlaying ? <Pause className="w-10 h-10 fill-white" /> : <Play className="w-10 h-10 fill-white ml-2" />}
                      </Button>
                      
                      <div className="flex-grow space-y-6 w-full">
                        <div className="flex justify-between items-end">
                          <div className="space-y-1">
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Now Playing</span>
                            <h3 className="text-xl font-black text-foreground">Audio Track - Full Duration</h3>
                          </div>
                          <span className="text-xs font-black text-muted-foreground tabular-nums">04:22 / 30:00</span>
                        </div>
                        <div className="h-4 bg-muted rounded-full overflow-hidden relative group cursor-pointer">
                          <motion.div 
                            className="absolute top-0 left-0 h-full bg-gradient-primary" 
                            initial={{ width: "15%" }}
                            animate={{ width: isPlaying ? "80%" : "15%" }}
                            transition={{ duration: isPlaying ? 1800 : 0.5, ease: "linear" }}
                          />
                        </div>
                        <div className="flex gap-4">
                          <Button variant="outline" className="rounded-xl border-border hover:bg-muted text-muted-foreground gap-2">
                            <RotateCcw size={16} /> 10s
                          </Button>
                          <Button variant="outline" className="rounded-xl border-border hover:bg-muted text-muted-foreground">
                            Playback Speed: 1.0x
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Questions Sections */}
                <div className="space-y-8">
                  {listeningTestData.parts.map((part) => (
                    <Card key={part.id} className="p-10 rounded-[48px] bg-card border border-border shadow-sm relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-10 text-primary opacity-[0.05] group-hover:scale-110 transition-transform">
                        <SmallFlowerShape />
                      </div>
                      <div className="relative z-10 mb-8 pb-6 border-b border-border">
                        <h3 className="text-2xl font-black text-foreground mb-2">{part.title}</h3>
                        <p className="text-sm font-bold text-primary bg-primary/10 inline-block px-4 py-2 rounded-full italic">
                          {part.instructions}
                        </p>
                      </div>

                      <div className="space-y-8 relative z-10">
                        {part.questions.map((q) => (
                          <div key={q.id} className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 group/q">
                            <div className="md:col-span-1">
                              <div className="w-10 h-10 rounded-2xl bg-muted border border-border flex items-center justify-center font-black text-muted-foreground group-hover/q:border-primary/20 group-hover/q:text-primary transition-all">
                                {q.id}
                              </div>
                            </div>
                            <div className="md:col-span-5">
                              <label className="text-foreground font-bold text-sm tracking-tight">{q.label}</label>
                            </div>
                            <div className="md:col-span-6">
                              <input 
                                type="text" 
                                className="w-full bg-muted border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-background focus:border-primary outline-none transition-all font-bold text-foreground shadow-inner"
                                placeholder={q.placeholder}
                                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                                value={answers[q.id] || ""}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Progress Card */}
              <div className="lg:col-span-4 space-y-8">
                <Card className="p-8 rounded-[40px] bg-card dark:bg-gray-900 shadow-2xl sticky top-28 overflow-hidden border border-border">
                  <div className="absolute top-0 right-0 p-8 text-foreground opacity-[0.05]">
                    <CheckCircle size={100} />
                  </div>
                  
                  <h3 className="text-xl font-black text-foreground mb-6 tracking-tight flex items-center gap-3 relative z-10">
                    Exam Progress
                  </h3>
                  
                  <div className="space-y-6 relative z-10">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Completion</span>
                      <span className="text-2xl font-black text-foreground">{Object.keys(answers).length} / 40</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-primary" 
                        initial={{ width: 0 }}
                        animate={{ width: `${(Object.keys(answers).length / 40) * 100}%` }}
                      />
                    </div>
                    <div className="pt-6 border-t border-border space-y-4">
                      <Button className="w-full h-16 rounded-2xl bg-gradient-primary hover:opacity-90 text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20">
                        Submit Answers
                      </Button>
                      <p className="text-[10px] text-muted-foreground font-medium text-center italic">
                        You can review your answers before final submission at the end of Part 4.
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-8 rounded-[40px] bg-blue-500/5 border-2 border-blue-500/10 shadow-none">
                  <h4 className="text-sm font-black text-foreground mb-4 uppercase tracking-widest">Test Information</h4>
                  <ul className="space-y-4">
                    {[
                      { label: "Status", val: "Active Practice", color: "text-green-600" },
                      { label: "Module", val: moduleId.charAt(0).toUpperCase() + moduleId.slice(1), color: "text-blue-600 dark:text-blue-400" },
                      { label: "Content", val: `Cambridge ${bookId}`, color: "text-foreground" }
                    ].map(item => (
                      <li key={item.label} className="flex justify-between border-b border-blue-500/10 pb-3">
                        <span className="text-[10px] font-black text-muted-foreground uppercase">{item.label}</span>
                        <span className={cn("text-xs font-black", item.color)}>{item.val}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
