"use client";

import React, { useMemo, useState, Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, 
  Library, 
  Mic2, 
  Headphones, 
  PenTool, 
  Sparkles,
  ArrowRight,
  BookText,
  MessageSquare,
  ChevronLeft,
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle, 
  Volume2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";

// Background Shapes
const SmallSemiCircle = () => (
  <svg className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-8 -mt-8 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const SmallFlowerShape = () => (
  <svg className="absolute top-0 right-0 w-36 h-36 opacity-20 -mr-8 -mt-8 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" className="text-primary" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" className="text-primary" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute bottom-0 left-0 w-[45rem] h-[45rem] opacity-[0.05] -ml-40 -mb-40 pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        className="text-primary"
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const resources = [
  {
    id: "cambridge",
    title: "Cambridge IELTS Books",
    description: "Official practice materials from Cambridge (Books 1–19). The gold standard for IELTS preparation.",
    badge: "Official Books",
    icon: BookOpen,
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    accent: "#3B82F6",
    features: ["Books 1-19 Available", "Authentic Test Format", "Full Answer Keys"]
  },
  {
    id: "prep",
    title: "Other Materials",
    description: "Handpicked resources including vocabulary lists, grammar guides, and expert strategy documents.",
    badge: "Expert Prep",
    icon: Library,
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    accent: "#8B5CF6",
    features: ["Topic Specific Vocab", "Grammar Masterclass", "Band 8+ Strategies"]
  }
];

const modules = [
  {
    id: "speaking",
    name: "Speaking Practice",
    description: "Practice with Monica AI. Get instant feedback on fluency, pronunciation, and coherence.",
    icon: Mic2,
    badge: "AI Powered",
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    accent: "#F59E0B"
  },
  {
    id: "listening",
    name: "Listening",
    description: "Master listening with real test recordings and interactive question types.",
    icon: Headphones,
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    accent: "#3B82F6"
  },
  {
    id: "reading",
    name: "Reading",
    description: "Academic and General training passages with time-saving reading techniques.",
    icon: BookText,
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    accent: "#10B981"
  },
  {
    id: "writing",
    name: "Writing",
    description: "Task 1 & 2 practice with AI band score prediction and vocabulary suggestions.",
    icon: PenTool,
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    accent: "#8B5CF6"
  },
];

// Books List 1-19
const cambridgeBooks = Array.from({ length: 19 }, (_, i) => ({
  id: `${i + 1}`,
  title: `Cambridge IELTS ${i + 1}`,
  year: 2024 - (19 - (i + 1)),
  difficulty: i < 5 ? 'Classic' : i < 15 ? 'Standard' : 'Academic'
}));

// Mock Listening Data for Book 9
const listeningTestData = {
  bookId: "9",
  testId: "Testing 1",
  audioSrc: "/assets/audio/sample-listening.mp3", // Placeholder
  parts: [
    {
      id: 1,
      title: "Part 1: Social Context",
      instructions: "Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
      questions: [
        { id: 1, label: "Name of the caller:", placeholder: "e.g. John Doe" },
        { id: 2, label: "Phone number:", placeholder: "Enter number" },
        { id: 3, label: "Date of booking:", placeholder: "e.g. 12th June" }
      ]
    },
    {
      id: 2,
      title: "Part 2: Educational Context",
      instructions: "Complete the notes below.",
      questions: [
        { id: 4, label: "Library location:", placeholder: "e.g. Ground floor" },
        { id: 5, label: "Opening hours:", placeholder: "e.g. 9am - 5pm" },
        { id: 6, label: "Registration fee:", placeholder: "e.g. $10" }
      ]
    },
    {
      id: 3,
      title: "Part 3: Academic Discussion",
      instructions: "Choose the correct letter, A, B or C.",
      questions: [
        { id: 7, label: "7. Why did Sarah choose this course?", placeholder: "Type A, B, or C" },
        { id: 8, label: "8. What was the main difficulty?", placeholder: "Type A, B, or C" },
        { id: 9, label: "9. Future research focus:", placeholder: "Type A, B, or C" }
      ]
    }
  ]
};

function PracticeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedResource = searchParams.get("resource");
  const selectedModule = searchParams.get("module");
  const selectedBook = searchParams.get("book");

  const [isPlaying, setIsPlaying] = useState(false);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});

  const activeResource = useMemo(() => 
    resources.find(r => r.id === selectedResource),
    [selectedResource]
  );

  const handleSelectResource = (id: string) => {
    router.push(`/practice?resource=${id}`);
  };

  const handleSelectModule = (id: string) => {
    router.push(`/practice?resource=${selectedResource}&module=${id}`);
  };

  const handleSelectBook = (id: string) => {
    router.push(`/practice?resource=${selectedResource}&module=${selectedModule}&book=${id}`);
  };

  const handleBackToModules = () => {
    router.push(`/practice?resource=${selectedResource}`);
  };

  const handleBackToBooks = () => {
    router.push(`/practice?resource=${selectedResource}&module=${selectedModule}`);
  };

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
          
          <AnimatePresence mode="wait">
            {!selectedResource ? (
              // STEP 1: RESOURCE SELECTION
              <motion.div
                key="selection"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-16">
                  <div className="space-y-6 max-w-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-card shadow-lg flex items-center justify-center border border-border">
                        <MessageSquare className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Practice Hub</span>
                        <p className="text-sm font-black text-foreground">Choose Your Learning Path</p>
                      </div>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                      Practice <span className="text-gradient-primary">Resources</span>
                    </h1>
                    <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                      Select a resource category to begin your targeted IELTS preparation.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {resources.map((resource, index) => (
                    <motion.div
                      key={resource.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className="cursor-pointer"
                      onClick={() => handleSelectResource(resource.id)}
                    >
                      <Card className={cn(
                        "relative h-full rounded-[48px] border-none shadow-none p-10 flex flex-col justify-between overflow-hidden transition-all duration-300",
                        resource.bg
                      )}>
                        <div style={{ color: resource.accent }}>
                          <SmallFlowerShape />
                        </div>

                        <div className="flex justify-between items-start relative z-10 mb-8">
                          <div className={cn(
                            "w-16 h-16 rounded-full flex items-center justify-center border-4 border-background shadow-sm",
                            resource.iconBg
                          )}>
                            <resource.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                          </div>
                          <Badge className="bg-background/60 text-foreground border-none px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase">
                            {resource.badge}
                          </Badge>
                        </div>

                        <div className="relative z-10 flex-grow">
                          <h3 className="text-4xl font-black mb-4 text-foreground tracking-tight leading-tight">
                            {resource.title}
                          </h3>
                          <p className="text-muted-foreground font-semibold mb-8 leading-relaxed text-lg">
                            {resource.description}
                          </p>
                          <div className="space-y-3 mb-8">
                            {resource.features.map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-foreground font-bold">
                                <Sparkles className="w-5 h-5 text-primary" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="relative z-10 pt-4">
                          <Button className="w-full h-16 rounded-2xl bg-gradient-primary hover:bg-gradient-primary-hover text-white font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-primary/20 group">
                            Explore Now
                            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : !selectedModule ? (
              // STEP 2: MODULE SELECTION
              <motion.div
                key="modules"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5 }}
              >
                <div className="mb-12">
                  <button 
                    onClick={() => router.push('/practice')}
                    className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group"
                  >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Resources
                  </button>

                  <div className="flex flex-col lg:flex-row justify-between items-end gap-8">
                    <div className="space-y-4 max-w-2xl">
                        <Badge className={cn(
                          "px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none",
                          activeResource?.bg || "bg-muted",
                          "text-foreground"
                        )}>
                          Selected: {activeResource?.title}
                        </Badge>
                        <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                          Practice <span className="text-gradient-primary">Skill Modules</span>
                        </h2>
                        <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                          Choose a specific skill to practice using {activeResource?.title} resources.
                        </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {modules.map((module, index) => (
                    <motion.div
                      key={module.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      whileHover={{ scale: 1.05 }}
                      className="cursor-pointer"
                      onClick={() => handleSelectModule(module.id)}
                    >
                      <Card className={cn(
                        "p-8 rounded-[48px] border-none shadow-none flex flex-col justify-between h-[420px] overflow-hidden transition-all duration-500 relative group",
                        module.bg
                      )}>
                        <div style={{ color: module.accent }}>
                          {index % 2 === 0 ? <SmallFlowerShape /> : <SmallSemiCircle />}
                        </div>
                        <div className="flex justify-between items-start relative z-10">
                          <div className={cn(
                            "w-14 h-14 rounded-full flex items-center justify-center border-4 border-background shadow-sm transition-transform duration-500 group-hover:scale-110",
                            module.iconBg
                          )}>
                            <module.icon className="w-6 h-6 text-white stroke-[2.5px]" />
                          </div>
                          {module.badge && (
                            <Badge className="px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border-none bg-background/50 text-primary">
                              {module.badge}
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-4 relative z-10">
                          <h4 className="text-2xl font-black text-foreground tracking-tight leading-tight">{module.name}</h4>
                          <p className="text-sm text-muted-foreground font-semibold leading-relaxed">
                            {module.description}
                          </p>
                          <Button className="w-full h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 shadow-sm mt-4 bg-background border-2 border-primary/10 text-primary hover:bg-background">
                            Start Practicing
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : !selectedBook && selectedModule === 'listening' ? (
              // STEP 3: BOOK SELECTION (LISTENING)
              <motion.div
                key="books"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5 }}
              >
                <div className="mb-12">
                  <button 
                    onClick={handleBackToModules}
                    className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group"
                  >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Skills
                  </button>

                  <div className="flex flex-col lg:flex-row justify-between items-end gap-8">
                    <div className="space-y-4 max-w-2xl">
                        <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-blue-500/10 text-foreground">
                          Listening Practice
                        </Badge>
                        <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                          Cambridge <span className="text-gradient-primary">Books Library</span>
                        </h2>
                        <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                          Select a Cambridge IELTS book to practice specific listening tests.
                        </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {cambridgeBooks.map((book, index) => (
                    <motion.div
                      key={book.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      whileHover={{ y: -5 }}
                      onClick={() => handleSelectBook(book.id)}
                      className="cursor-pointer"
                    >
                      <Card className="p-6 rounded-[32px] border-none shadow-sm bg-card hover:shadow-xl transition-all flex flex-col items-center gap-4 text-center group">
                        <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center border border-blue-200 group-hover:scale-110 transition-transform">
                          <BookOpen className="w-8 h-8 text-blue-500" />
                        </div>
                        <div>
                          <h4 className="font-black text-foreground text-sm">Book {book.id}</h4>
                          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{book.difficulty}</span>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : selectedBook && selectedModule === 'listening' ? (
              // STEP 4: LISTENING PRACTICE UI (BOOK 9 EXAMPLE)
              <motion.div
                key="listening-ui"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="mb-10">
                  <button 
                    onClick={handleBackToBooks}
                    className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-6 group"
                  >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Books
                  </button>

                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-[32px] bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary/20">
                      <Headphones className="w-10 h-10 text-white" />
                    </div>
                    <div>
                       <Badge className="bg-primary/10 text-primary border-none mb-1">
                        Book {selectedBook} • Test 1
                      </Badge>
                       <h2 className="text-4xl font-black text-foreground tracking-tight">Listening Practice</h2>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  {/* Left Column: Player & Parts */}
                  <div className="lg:col-span-8 space-y-10">
                    {/* Audio Player Card */}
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
                            { label: "Module", val: "Listening", color: "text-blue-600 dark:text-blue-400" },
                            { label: "Content", val: "Cambridge 9", color: "text-foreground" }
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
            ) : (
              // DEFAULT / OTHER MODULES
              <motion.div
                key="other"
                className="py-40 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                 <div className="w-20 h-20 rounded-3xl bg-muted border border-border mx-auto mb-8 flex items-center justify-center">
                   <Sparkles className="text-muted-foreground/20" />
                 </div>
                 <h2 className="text-3xl font-black text-foreground mb-4">Module Under Development</h2>
                 <p className="text-muted-foreground font-medium">We are currently curating premium content for this section.</p>
                 <Button onClick={handleBackToModules} className="mt-8 rounded-2xl border-2 border-primary/10 text-primary hover:bg-background">Return to Selection</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />

    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PracticeContent />
    </Suspense>
  );
}
