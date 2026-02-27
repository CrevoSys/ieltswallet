"use client";

import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface SuccessViewProps {
  mode: "login" | "signup";
}

export const SuccessView = ({ mode }: SuccessViewProps) => {
  return (
    <motion.div
      key="success"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-10"
    >
      <div className="w-24 h-24 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-12 h-12 text-green-500" />
      </div>
      <h3 className="text-3xl font-black text-foreground mb-2">
        {mode === "login" ? "Welcome Back!" : "Account Created!"}
      </h3>
      <p className="text-muted-foreground font-medium text-lg">
        Redirecting you to the dashboard...
      </p>
      <div className="mt-8 w-48 h-1.5 bg-muted rounded-full overflow-hidden mx-auto">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="h-full bg-green-500"
        />
      </div>
    </motion.div>
  );
};
