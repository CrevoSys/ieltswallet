"use client";

import React, { useState, useRef } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, 
  Search, 
  Star, 
  Video, 
  FileText, 
  GraduationCap,
  Lock,
  ChevronRight,
  LayoutGrid,
  Filter,
  Layers
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const categories = [
  { id: "all", label: "All Library", icon: LayoutGrid, color: "text-muted-foreground" },
  { id: "books", label: "Cambridge Books", icon: BookOpen, color: "text-blue-600 dark:text-blue-400" },
  { id: "vocabulary", label: "Vocabulary", icon: GraduationCap, color: "text-purple-600 dark:text-purple-400" },
  { id: "grammar", label: "Grammar", icon: FileText, color: "text-emerald-600 dark:text-emerald-400" },
  { id: "videos", label: "Video Lessons", icon: Video, color: "text-orange-600 dark:text-orange-400" },
];

const materials = [
  {
    id: 1,
    title: "Cambridge IELTS 19 Academic",
    category: "books",
    type: "Digital + Audio",
    rating: 4.9,
    downloads: "12k+",
    premium: true,
    accent: "#3B82F6",
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    icon: BookOpen,
    shape: "flower"
  },
  {
    id: 2,
    title: "7-Day Vocabulary Intensive",
    category: "vocabulary",
    type: "E-Book",
    rating: 4.8,
    downloads: "8k+",
    premium: false,
    accent: "#8B5CF6",
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    icon: GraduationCap,
    shape: "semi-circle"
  },
  {
    id: 3,
    title: "IELTS Grammar Essentials",
    category: "grammar",
    type: "PDF Guide",
    rating: 4.7,
    downloads: "15k+",
    premium: false,
    accent: "#10B981",
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    icon: FileText,
    shape: "flower"
  },
  {
    id: 4,
    title: "Speaking Band 8+ Mastery",
    category: "videos",
    type: "Video Course",
    rating: 5.0,
    downloads: "5k+",
    premium: true,
    accent: "#F59E0B",
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    icon: Video,
    shape: "semi-circle"
  },
  {
    id: 5,
    title: "Cambridge IELTS 18 General",
    category: "books",
    type: "Digital + Audio",
    rating: 4.9,
    downloads: "10k+",
    premium: true,
    accent: "#3B82F6",
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    icon: BookOpen,
    shape: "semi-circle"
  },
  {
    id: 6,
    title: "Academic Writing Task 2",
    category: "grammar",
    type: "Templates",
    rating: 4.8,
    downloads: "20k+",
    premium: false,
    accent: "#EC4899",
    bg: "bg-[#FCE4EC] dark:bg-pink-950/30",
    iconBg: "bg-[#F8BBD0] dark:bg-pink-400",
    icon: FileText,
    shape: "flower"
  },
];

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

const LibraryIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m16 6 4 14" />
    <path d="M12 6v14" />
    <path d="M8 8v12" />
    <path d="M4 4v16" />
  </svg>
);

export default function MaterialsPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  
  const filteredMaterials = materials.filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle />
      <FlowerShape />

      {/* Hero Dashboard Header */}
      <header className="pt-28 pb-12 px-4 relative z-10 overflow-hidden">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            <div className="space-y-8 relative z-10">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4"
              >
                <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform">
                  <LibraryIcon className="w-7 h-7 text-primary" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Digital Vault</span>
                  <span className="text-sm font-black text-foreground">v2.4.0 Extended</span>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "circOut" }}
              >
                <h1 className="text-6xl md:text-8xl font-black text-foreground tracking-tighter leading-[0.85] mb-8">
                  The <span className="text-gradient-primary">Material</span> <br /> 
                  Ecosystem
                </h1>
                <p className="text-muted-foreground text-xl md:text-2xl font-medium max-w-lg leading-relaxed">
                  Unlock the full potential of your IELTS journey with our curated, high-fidelity resource engine.
                </p>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative group lg:mt-[-40px]"
            >
              {/* Vibrant Accent Glow */}
              <div className="absolute inset-x-0 -bottom-10 h-2/3 bg-primary/20 blur-[120px] rounded-full group-hover:bg-primary/30 transition-all duration-1000 opacity-60" />
              
              <div className="relative p-1.5 rounded-[56px] bg-card border-2 border-primary/10 shadow-[0_40px_100px_-20px_rgba(23,89,241,0.15)] overflow-hidden transition-all duration-500 group-hover:border-primary/20 group-hover:shadow-[0_40px_100px_-20px_rgba(23,89,241,0.25)]">
                <div className="p-10 rounded-[50px] bg-card/50 backdrop-blur-xl space-y-8">
                  <div className="flex items-center justify-between border-b border-border pb-6">
                    <div className="flex items-center gap-4">
                      <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-[#FF5F57] shadow-sm shadow-[#FF5F57]/50" />
                        <div className="w-3 h-3 rounded-full bg-[#FFBD2E] shadow-sm shadow-[#FFBD2E]/50" />
                        <div className="w-3 h-3 rounded-full bg-[#27C93F] shadow-sm shadow-[#27C93F]/50" />
                      </div>
                      <div className="w-px h-4 bg-border" />
                      <h3 className="font-black text-foreground text-[10px] uppercase tracking-[0.25em]">Global Indexing</h3>
                    </div>
                    <Badge className="bg-primary/10 text-primary border-none text-[9px] font-black tracking-widest uppercase py-1 px-3">
                      Search Eng v4
                    </Badge>
                  </div>

                  <div className="space-y-8">
                    <div className="relative group/input">
                      <div className="absolute -inset-1 bg-gradient-primary blur-lg opacity-0 group-focus-within/input:opacity-20 transition-opacity duration-500 rounded-[28px]" />
                      <div className="relative">
                        <div className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-lg shadow-blue-500/20 transition-transform group-hover/input:scale-105">
                          <Search className="text-white w-6 h-6 stroke-[3px]" />
                        </div>
                        <Input 
                          placeholder="What are you preparing for today?"
                          className="pl-24 h-22 bg-background border-2 border-border rounded-[28px] focus-visible:ring-primary/10 focus-visible:border-primary/30 text-2xl font-black placeholder:text-muted-foreground transition-all shadow-inner"
                          value={searchQuery}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4 px-2">
                       <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Trending Now:</span>
                       <div className="flex flex-wrap gap-2">
                        {["Cambridge 19", "Templates", "Mock Tests", "Band 8"].map(tag => (
                          <button key={tag} className="px-5 py-2.5 rounded-2xl bg-card border-2 border-border text-muted-foreground text-[10px] font-black uppercase tracking-widest hover:border-primary/40 hover:text-primary hover:shadow-lg hover:shadow-primary/5 transition-all">
                            {tag}
                          </button>
                        ))}
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </header>

      {/* Precision Filter Navigation */}
      <section className="sticky top-16 z-30 py-6 border-b border-border bg-background/30 backdrop-blur-3xl">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-2 p-2 bg-card rounded-[28px] shadow-2xl overflow-x-auto no-scrollbar max-w-full border border-border">
              {categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={cn(
                      "flex items-center gap-3 px-8 py-3.5 rounded-[22px] font-black text-xs uppercase tracking-[0.1em] transition-all duration-500 whitespace-nowrap",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-xl shadow-primary/20" 
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <cat.icon className={cn("w-4 h-4 transition-transform duration-500", isActive && "scale-110", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                    {cat.label}
                  </button>
                );
              })}
            </div>
            
            <div className="flex items-center gap-10">
               <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Total Assets</span>
                  <div className="flex items-center gap-3">
                     <span className="text-lg font-black text-foreground">{filteredMaterials.length}</span>
                     <Layers className="w-5 h-5 text-primary" />
                  </div>
               </div>
               <div className="w-px h-12 bg-border hidden md:block" />
               <Button className="rounded-2xl h-14 px-8 bg-card border border-border shadow-sm hover:shadow-md transition-all">
                  <Filter className="w-5 h-5 text-foreground" />
               </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Discovery Engine */}
      <section className="py-20 px-4" ref={containerRef}>
        <div className="container mx-auto max-w-7xl">
          {/* High-Fidelity Resource Grid */}
          <div className="flex-grow">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-2xl font-black text-foreground tracking-tight">
                Displaying {filteredMaterials.length} Resources
              </h2>
              <div className="flex gap-2">
                <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center shadow-sm">
                  <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                    <div className="bg-foreground rounded-[1px]" />
                    <div className="bg-muted-foreground rounded-[1px]" />
                    <div className="bg-muted-foreground rounded-[1px]" />
                    <div className="bg-foreground rounded-[1px]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              <AnimatePresence mode="popLayout">
                {filteredMaterials.map((item, index) => (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.98, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                  >
                    <Card className={cn(
                      "relative h-[480px] rounded-[48px] border-none shadow-none p-10 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:scale-[1.02]",
                      item.bg
                    )}>
                      {/* Decorative Background Shape */}
                      <div style={{ color: item.accent }}>
                        {item.shape === "semi-circle" ? <SmallSemiCircle /> : <SmallFlowerShape />}
                      </div>

                      {/* Icon Container similar to Pricing/Features */}
                      <div className="flex justify-between items-start relative z-10">
                        <div className={cn(
                          "w-16 h-16 rounded-full flex items-center justify-center border-4 border-background shadow-sm",
                          item.iconBg
                        )}>
                          <item.icon className="w-8 h-8 text-white stroke-[2.5px]" />
                        </div>
                        
                        {item.premium && (
                          <Badge
                            variant="outline"
                            className="font-black px-4 py-1.5 rounded-full border-2 bg-background/50 border-primary/50 text-primary text-[10px] tracking-widest uppercase"
                          >
                            <Lock className="w-3 h-3 mr-1.5" />
                            PREMIUM
                          </Badge>
                        )}
                      </div>

                      <div className="relative z-10 mt-6">
                         <div className="flex items-center gap-2 mb-4">
                            <Badge className="bg-background/60 text-muted-foreground font-extrabold border-none px-4 py-1 rounded-full text-[10px] uppercase tracking-widest">
                               {item.type}
                            </Badge>
                            <div className="flex items-center gap-1.5 text-orange-500 font-black text-sm bg-background/40 px-3 py-1 rounded-full">
                               <Star className="w-3.5 h-3.5 fill-current" />
                               {item.rating}
                            </div>
                         </div>
                         
                         <h3 className="text-2xl font-black text-foreground mb-4 tracking-tight leading-tight">
                            {item.title}
                         </h3>
                         
                         <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground font-black tracking-widest uppercase mb-1">Total Downloads</span>
                            <span className="text-base font-black text-foreground">{item.downloads} worldwide</span>
                         </div>
                      </div>

                      <div className="mt-8 relative z-10">
                         <Button className={cn(
                           "w-full rounded-[24px] h-14 text-sm font-black transition-all shadow-lg active:scale-95 group/btn overflow-hidden relative uppercase tracking-widest",
                           item.premium 
                             ? "bg-card text-primary border-2 border-primary/10 hover:border-primary/30" 
                             : "bg-gradient-primary hover:bg-gradient-primary-hover text-white shadow-primary/20"
                         )}>
                           <span className="relative z-10 flex items-center justify-center gap-3">
                              {item.premium ? 'Unlock Vault' : 'Download Now'}
                              <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1.5 transition-transform" />
                           </span>
                         </Button>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Advanced Intelligence Empty State */}
            {filteredMaterials.length === 0 && (
              <div className="text-center py-40 bg-card rounded-[80px] border border-border relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative z-10"
                >
                  <div className="w-24 h-24 rounded-[32px] bg-background shadow-xl border border-border flex items-center justify-center mx-auto mb-10">
                    <Search className="w-10 h-10 text-muted-foreground/20" />
                  </div>
                  <h3 className="text-4xl font-black text-foreground mb-4 tracking-tighter">Query Unsuccessful</h3>
                  <p className="text-muted-foreground text-lg font-medium max-w-sm mx-auto leading-relaxed">
                    We couldn&apos;t find any assets matching that criteria. Try adjusting your parameters.
                  </p>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
