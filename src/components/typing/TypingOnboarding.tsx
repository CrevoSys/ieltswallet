"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Step = { title: string; description: string; body: React.ReactNode };

interface TypingOnboardingProps {
  isOpen: boolean;
  onClose: () => void;
  steps?: Step[];
  finishLabel?: string;
}

const rows = ["QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,./"];
// Resting keys, left pinky to right pinky; each lights up in turn, then the thumbs on space.
const home = ["A", "S", "D", "F", "J", "K", "L", ";"];
const STEP = 0.45; // seconds per key
const CYCLE = (home.length + 1) * STEP;

const keyBase =
  "relative flex items-center justify-center rounded-md border text-xs font-medium h-8 w-6 sm:h-12 sm:w-12 sm:rounded-lg sm:text-sm";
const tap = (i: number) => ({ animation: `home-tap ${CYCLE}s ease-out ${i * STEP}s infinite` });

function Keyboard() {
  return (
    <div className="rounded-2xl bg-muted/50 px-2 py-6 sm:px-8 sm:py-8" aria-hidden="true">
      <style>{`
        @keyframes home-tap {
          0%, 14%, 100% { transform: translateY(0); background-color: color-mix(in oklab, #CC5500 12%, var(--background)); }
          4% { transform: translateY(2px); background-color: #CC5500; color: #fff; }
        }
        @media (prefers-reduced-motion: reduce) { [data-home-key] { animation: none !important; } }
      `}</style>
      <div className="space-y-2">
        {rows.map((row, r) => (
          <div key={row} className="flex justify-center gap-1 sm:gap-1.5" style={{ paddingLeft: `${r * 0.75}rem` }}>
            {row.split("").map((k) => {
              const i = home.indexOf(k);
              return i === -1 ? (
                <div key={k} className={cn(keyBase, "border-border/60 bg-background/50 text-muted-foreground/40")}>
                  {k}
                </div>
              ) : (
                <div
                  key={k}
                  data-home-key
                  style={tap(i)}
                  className={cn(keyBase, "border-cta/40 bg-cta/10 text-cta")}
                >
                  {k}
                  {(k === "F" || k === "J") && <span className="absolute bottom-1.5 h-0.5 w-2.5 rounded bg-current" />}
                </div>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center pt-1">
          <div
            data-home-key
            style={tap(home.length)}
            className={cn(keyBase, "w-32 border-cta/40 bg-cta/10 text-xs text-cta sm:w-72")}
          >
            space
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 text-center text-sm">
        <p>
          <span className="block font-medium text-foreground">Left hand</span>
          <span className="text-muted-foreground">A S D F</span>
        </p>
        <p>
          <span className="block font-medium text-foreground">Thumbs</span>
          <span className="text-muted-foreground">Space</span>
        </p>
        <p>
          <span className="block font-medium text-foreground">Right hand</span>
          <span className="text-muted-foreground">J K L ;</span>
        </p>
      </div>
    </div>
  );
}

function Points({ items }: { items: [string, string][] }) {
  return (
    <ol className="space-y-4">
      {items.map(([title, text], i) => (
        <li key={title} className="flex gap-4">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium tabular-nums text-muted-foreground">
            {i + 1}
          </span>
          <div>
            <p className="font-medium text-foreground">{title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const homeRowStep: Step = {
  title: "Put your fingers on the home row",
  description: "Left hand on A S D F, right hand on J K L ;. Feel for the bumps on F and J without looking.",
  body: (
    <div className="space-y-5">
      <Keyboard />
      <p className="text-sm text-muted-foreground">
        This is where your hands rest. Each finger reaches up or down for nearby keys, then comes back here. Keep your eyes on the screen, not the keyboard.
      </p>
    </div>
  ),
};

/** Shown before the learn-to-type lessons. */
export const learnSteps: Step[] = [
  homeRowStep,
  {
    title: "How a lesson works",
    description: "Each lesson adds a few keys, starting with F and J, and ends with real words.",
    body: (
      <Points
        items={[
          ["Press the key that lights up", "The orange key on the keyboard is the next letter. A tick appears when you get it right."],
          ["A wrong key makes an error sound", "The letter turns red and counts as a mistake. Press the right key to move on."],
          ["Follow the finger hint", "Below the letters you will see which finger to use, like \"left index finger\"."],
          ["Go back to the home row", "After each key, return your finger to its resting place. Try not to look down."],
        ]}
      />
    ),
  },
];

const defaultSteps: Step[] = [
  homeRowStep,
  {
    title: "How a session works",
    description: "Choose a level, a passage length and a time limit at the top of the page.",
    body: (
      <Points
        items={[
          ["The timer starts on your first key", "There is no countdown. Click the passage and type when you are ready."],
          ["Red means a mistake", "Press Backspace to fix it. Mistakes lower your accuracy."],
          ["The session ends at the last word or the time limit", "You then see your words per minute (WPM) and accuracy."],
          ["Press Esc to restart", "Start the same passage again at any time."],
        ]}
      />
    ),
  },
  {
    title: "Practise for the IELTS writing test",
    description: "On the computer test you type about 400 words across two tasks in 60 minutes, plus planning and checking.",
    body: (
      <Points
        items={[
          ["Get accuracy above 95% first", "Fixing typos costs more time than typing slowly. Speed comes once your fingers stop guessing."],
          ["Then aim for 35 WPM or more", "At that speed, typing your essays takes under 15 minutes and leaves time to think."],
          ["Practise 10 minutes a day", "Short daily sessions build muscle memory faster than one long session a week."],
          ["Move up a level when it feels easy", "Expert passages use longer academic words, like the ones in Task 2 essays."],
        ]}
      />
    ),
  },
];

export default function TypingOnboarding({
  isOpen,
  onClose,
  steps = defaultSteps,
  finishLabel = "Start practising",
}: TypingOnboardingProps) {
  const [step, setStep] = useState(0);
  const last = step === steps.length - 1;

  const close = () => {
    onClose();
    setStep(0);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-3xl gap-0 p-6 sm:p-10">
        <p className="text-sm text-muted-foreground tabular-nums">
          Step {step + 1} of {steps.length}
        </p>
        <DialogTitle className="mt-2 text-2xl font-semibold leading-snug tracking-tight">{steps[step].title}</DialogTitle>
        <DialogDescription className="mt-2 text-base text-muted-foreground">{steps[step].description}</DialogDescription>

        <div className="mt-8 min-h-[22rem]">{steps[step].body}</div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
          <div className="flex gap-1.5" aria-hidden="true">
            {steps.map((_, i) => (
              <span
                key={i}
                className={cn("h-1.5 rounded-full transition-all", i === step ? "w-6 bg-cta" : "w-1.5 bg-muted-foreground/30")}
              />
            ))}
          </div>
          <div className="flex gap-2">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            ) : (
              <Button variant="ghost" onClick={close}>
                Skip
              </Button>
            )}
            <Button className="bg-cta text-white hover:bg-cta-hover" onClick={() => (last ? close() : setStep(step + 1))}>{last ? finishLabel : "Next"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
