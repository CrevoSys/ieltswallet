"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Construction, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface DevelopmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: string;
}

export const DevelopmentModal = ({
  isOpen,
  onClose,
  feature = "This feature",
}: DevelopmentModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-primary/20 bg-background/95 backdrop-blur-xl">
        <DialogHeader className="space-y-4">
          <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <motion.div
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
            >
              <Construction className="h-10 w-10 text-primary" />
            </motion.div>
          </div>
          <div className="text-center space-y-2">
            <DialogTitle className="text-2xl font-black tracking-tight uppercase">
              Under Development
            </DialogTitle>
            <DialogDescription className="text-muted-foreground font-medium">
              We&apos;re currently building <span className="text-primary font-bold">{feature}</span> for you. 
              Stay tuned for something amazing!
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-2xl border border-primary/10 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <p className="text-sm font-semibold text-foreground/80">
            Expected release: Q2 2024
          </p>
        </div>

        <DialogFooter>
          <Button 
            onClick={onClose}
            className="w-full bg-gradient-primary hover:opacity-90 text-white font-bold h-12 rounded-xl border-none"
          >
            Got it, thanks!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
