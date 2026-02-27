"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface DecorationProps {
  className?: string;
}

export const SemiCircle = ({ className }: DecorationProps) => (
  <svg 
    className={cn("absolute opacity-10 pointer-events-none text-primary", className)} 
    viewBox="0 0 200 200" 
    fill="none"
  >
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

export const FlowerShape = ({ className }: DecorationProps) => (
  <svg 
    className={cn("absolute opacity-10 pointer-events-none text-purple-500", className)} 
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
