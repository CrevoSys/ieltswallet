"use client";

import React, { useMemo } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SemiCircle, FlowerShape, SmallFlowerShape, SmallSemiCircle } from "@/components/practice/BackgroundShapes";
import { resources, modules } from "@/lib/practice-data";

export default function ResourceModulesPage() {
  const params = useParams();
  const resourceId = params.resource as string;

  const activeResource = useMemo(() => 
    resources.find(r => r.id === resourceId),
    [resourceId]
  );

  if (!activeResource) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-black">Resource not found</h1>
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
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-12">
              <Link
                href="/practice"
                className="flex items-center gap-2 text-muted-foreground font-black text-xs uppercase tracking-widest hover:text-primary transition-colors mb-8 group"
              >
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Resources
              </Link>

              <div className="flex flex-col lg:flex-row justify-between items-end gap-8">
                <div className="space-y-4 max-w-2xl">
                    <Badge className={cn(
                      "px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest uppercase border-none",
                      activeResource.bg,
                      "text-foreground"
                    )}>
                      Selected: {activeResource.title}
                    </Badge>
                    <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter leading-none">
                      Practice <span className="text-gradient-primary">Skill Modules</span>
                    </h2>
                    <p className="text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                      Choose a specific skill to practice using {activeResource.title} resources.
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
                >
                  <Link href={`/practice/${resourceId}/${module.id}`}>
                    <Card className={cn(
                      "p-8 rounded-[48px] border-none shadow-none flex flex-col justify-between h-[420px] overflow-hidden transition-all duration-500 relative group cursor-pointer",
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
