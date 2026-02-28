"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { BookOpen, ChevronLeft, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";

const SemiCircle = () => (
  <svg
    className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
    <circle cx="200" cy="0" r="100" fill="currentColor" className="text-primary" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" className="text-primary" />
  </svg>
);

const FlowerShape = () => (
  <svg
    className="absolute bottom-0 left-0 w-[45rem] h-[45rem] opacity-[0.05] -ml-40 -mb-40 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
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

const cambridgeBooks = Array.from({ length: 19 }, (_, i) => {
  const id = i + 1;
  let theme;
  
  if (id <= 5) {
    theme = {
      bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
      iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
      accent: "#00A3E0",
      difficulty: "Classic",
      shape: "semi-circle"
    };
  } else if (id <= 15) {
    theme = {
      bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
      iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
      accent: "#9333EA",
      difficulty: "Standard",
      shape: "flower"
    };
  } else {
    theme = {
      bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
      iconBg: "bg-[#81C784] dark:bg-emerald-400",
      accent: "#2E7D32",
      difficulty: "Academic",
      shape: "semi-circle"
    };
  }

  return {
    id,
    title: `Cambridge IELTS ${id}`,
    year: 2024 - (19 - id),
    tests: 4,
    ...theme
  };
});

const SmallFlowerShape = () => (
  <svg
    className="absolute top-0 right-0 w-24 h-24 opacity-20 -mr-4 -mt-4 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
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

const SmallSemiCircle = () => (
  <svg
    className="absolute top-0 right-0 w-20 h-20 opacity-20 -mr-4 -mt-4 pointer-events-none"
    viewBox="0 0 200 200"
    fill="none"
  >
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

export default function CambridgeBooksPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle />
      <FlowerShape />

      <main className="pt-16 pb-20 px-4 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Back button */}
            <Link
              href="/practice"
              className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group inline-flex"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Practice
            </Link>

            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-12">
              <div className="space-y-4 max-w-2xl">
                <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-blue-500/10 text-foreground">
                  <BookOpen className="w-3 h-3 mr-1" />
                  Official Books
                </Badge>
                <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                  Cambridge{" "}
                  <span className="text-gradient-primary">Books Library</span>
                </h2>
                <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                  Choose from 19 official Cambridge IELTS books. Each book
                  contains 4 complete practice tests.
                </p>
              </div>
            </div>

            {/* Books Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {cambridgeBooks.map((book, index) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                  <Link href={`/practice/cambridge/book${book.id}`}>
                    <Card 
                      className={cn(
                        "rounded-[40px] border-none shadow-none p-6 flex flex-col items-center gap-6 text-center group cursor-pointer relative overflow-hidden transition-all duration-500 hover:ring-2 hover:ring-primary/20",
                        book.bg
                      )}
                    >
                      {/* Decorative Shape */}
                      <div style={{ color: book.accent }}>
                        {book.shape === "flower" ? <SmallFlowerShape /> : <SmallSemiCircle />}
                      </div>

                      <div className={cn(
                        "relative z-10 w-16 h-16 rounded-full flex items-center justify-center border-4 border-background shadow-sm transition-transform duration-500 group-hover:scale-110",
                        book.iconBg
                      )}>
                        <BookOpen className="w-8 h-8 text-white stroke-[2.5px]" />
                      </div>

                      <div className="relative z-10 w-full">
                        <Badge className="mb-2 bg-background/50 text-foreground border-none px-3 py-0.5 rounded-full font-black text-[8px] tracking-widest uppercase">
                          {book.difficulty}
                        </Badge>
                        <h4 className="font-black text-foreground text-lg tracking-tight">
                          Book {book.id}
                        </h4>
                        <div className="flex items-center justify-center gap-1 mt-2 mb-4">
                          <Sparkles className="w-3 h-3 text-muted-foreground" />
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                            {book.tests} Full Tests
                          </span>
                        </div>
                        <div className="pt-2">
                          <div className="w-full h-10 rounded-xl bg-background border-2 border-primary/5 text-primary text-[10px] font-black uppercase tracking-widest flex items-center justify-center transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                            Explore Book
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
