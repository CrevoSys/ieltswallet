"use client";

import React from "react";

export const SmallSemiCircle = () => (
  <svg className="absolute top-0 right-0 w-32 h-32 opacity-20 -mr-8 -mt-8 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

export const SmallFlowerShape = () => (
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

export const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-96 h-96 opacity-[0.05] -mr-24 -mt-24 pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" className="text-primary" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" className="text-primary" />
  </svg>
);

export const FlowerShape = () => (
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
