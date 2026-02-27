"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import gsap from "gsap";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const toggleRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl opacity-0">
        <Moon className="h-5 w-5" />
      </Button>
    );
  }

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    
    // Create a GSAP animation for the theme change
    // We'll use a circular reveal effect
    const toggleElement = toggleRef.current;
    if (!toggleElement) return;

    const rect = toggleElement.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    // Create overlay
    const overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.zIndex = "9999";
    overlay.style.pointerEvents = "none";
    
    // Create circle
    const circle = document.createElement("div");
    circle.style.position = "absolute";
    circle.style.left = `${x}px`;
    circle.style.top = `${y}px`;
    circle.style.width = "2px";
    circle.style.height = "2px";
    circle.style.borderRadius = "50%";
    circle.style.transform = "translate(-50%, -50%)";
    
    // Set color based on new theme
    circle.style.backgroundColor = newTheme === "dark" ? "oklch(0.12 0.02 260)" : "oklch(1 0 0)";
    
    overlay.appendChild(circle);
    document.body.appendChild(overlay);

    const maxRadius = Math.sqrt(Math.pow(window.innerWidth, 2) + Math.pow(window.innerHeight, 2));

    gsap.to(circle, {
      scale: maxRadius,
      duration: 0.8,
      ease: "power2.inOut",
      onStart: () => {
        // Change theme halfway through animation
        setTimeout(() => {
          setTheme(newTheme);
        }, 300);
      },
      onComplete: () => {
        document.body.removeChild(overlay);
      }
    });

    // Spin animation for the icon
    gsap.to(toggleElement, {
      rotate: theme === "light" ? 180 : 0,
      duration: 0.5,
      ease: "back.out(1.7)"
    });
  };

  return (
    <div ref={toggleRef} className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        className="w-10 h-10 rounded-xl hover:bg-accent/40 transition-colors"
      >
        <Sun className="h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        <Moon className="absolute h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    </div>
  );
}
