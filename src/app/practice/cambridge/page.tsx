"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { BookOpen, ChevronLeft, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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

const cambridgeBooks = Array.from({ length: 19 }, (_, i) => ({
  id: i + 1,
  title: `Cambridge IELTS ${i + 1}`,
  year: 2024 - (19 - (i + 1)),
  difficulty: i < 5 ? "Classic" : i < 15 ? "Standard" : "Academic",
  tests: 4,
}));

const difficultyColors: Record<string, string> = {
  Classic: "text-emerald-600 dark:text-emerald-400",
  Standard: "text-blue-600 dark:text-blue-400",
  Academic: "text-purple-600 dark:text-purple-400",
};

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
                  whileHover={{ y: -8 }}
                >
                  <Link href={`/practice/cambridge/book${book.id}`}>
                    <Card className="p-6 rounded-[32px] border-none shadow-sm bg-card hover:shadow-2xl transition-all duration-500 flex flex-col items-center gap-4 text-center group cursor-pointer relative overflow-hidden">
                      {/* Subtle glow on hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all duration-500" />

                      <div className="relative z-10 w-16 h-20 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 flex items-center justify-center border border-blue-200 dark:border-blue-700 group-hover:scale-110 transition-transform duration-500">
                        <BookOpen className="w-8 h-8 text-blue-500" />
                      </div>
                      <div className="relative z-10">
                        <h4 className="font-black text-foreground text-sm">
                          Book {book.id}
                        </h4>
                        <span
                          className={`text-[10px] font-black uppercase tracking-widest ${
                            difficultyColors[book.difficulty]
                          }`}
                        >
                          {book.difficulty}
                        </span>
                        <div className="flex items-center justify-center gap-1 mt-2">
                          <Sparkles className="w-3 h-3 text-muted-foreground" />
                          <span className="text-[10px] font-bold text-muted-foreground">
                            {book.tests} Tests
                          </span>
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
