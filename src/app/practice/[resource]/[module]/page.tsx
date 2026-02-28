"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { ChevronLeft, BookOpen, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SemiCircle, FlowerShape } from "@/components/practice/BackgroundShapes";
import { cambridgeBooks, modules } from "@/lib/practice-data";
import { Button } from "@/components/ui/button";

export default function ModuleBooksPage() {
  const params = useParams();
  const resourceId = params.resource as string;
  const moduleId = params.module as string;

  const currentModule = modules.find(m => m.id === moduleId);

  // For now, only Cambridge Listening is fully supported with books
  const isCambridgeListening = resourceId === "cambridge" && moduleId === "listening";

  if (!isCambridgeListening) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-background">
        <Navbar />
        <main className="pt-28 pb-20 px-4 relative z-10 text-center">
          <div className="py-40">
            <div className="w-20 h-20 rounded-3xl bg-muted border border-border mx-auto mb-8 flex items-center justify-center">
              <Sparkles className="text-muted-foreground/20" />
            </div>
            <h2 className="text-3xl font-black text-foreground mb-4">Module Under Development</h2>
            <p className="text-muted-foreground font-medium">We are currently curating premium content for this section.</p>
            <Link href={`/practice/${resourceId}`}>
              <Button className="mt-8 rounded-2xl border-2 border-primary/10 text-primary hover:bg-background">
                Return to Selection
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-background selection:bg-primary/20">
      <Navbar />
      <SemiCircle />
      <FlowerShape />

      <main className="pt-28 pb-20 px-4 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-12">
              <Link
                href={`/practice/${resourceId}`}
                className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group"
              >
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Skills
              </Link>

              <div className="flex flex-col lg:flex-row justify-between items-end gap-8">
                <div className="space-y-4 max-w-2xl">
                    <Badge className="px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none bg-blue-500/10 text-foreground">
                      {currentModule?.name} Practice
                    </Badge>
                    <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                      Cambridge <span className="text-gradient-primary">Books Library</span>
                    </h2>
                    <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                      Select a Cambridge IELTS book to practice specific {moduleId} tests.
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
                >
                  <Link href={`/practice/${resourceId}/${moduleId}/book${book.id}`}>
                    <Card className="p-6 rounded-[32px] border-none shadow-sm bg-card hover:shadow-xl transition-all flex flex-col items-center gap-4 text-center group cursor-pointer">
                      <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center border border-blue-200 group-hover:scale-110 transition-transform">
                        <BookOpen className="w-8 h-8 text-blue-500" />
                      </div>
                      <div>
                        <h4 className="font-black text-foreground text-sm">Book {book.id}</h4>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{book.difficulty}</span>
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
