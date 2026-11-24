"use client";

import React, { useState } from "react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { cn } from "@/lib/utils";

interface TypingOnboardingProps {
  isOpen: boolean;
  onClose: () => void;
}

// One colour per finger, mirrored on both hands.
const fingers = [
  { name: "Pinky", color: "bg-rose-400", keys: "QAZP;/" },
  { name: "Ring", color: "bg-amber-400", keys: "WSXOL." },
  { name: "Middle", color: "bg-emerald-400", keys: "EDCIK," },
  { name: "Index", color: "bg-sky-400", keys: "RFVTGBYHNUJM" },
];
const rows = ["QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,./"];
const fingerFor = (k: string) => fingers.find((f) => f.keys.includes(k))!;

function Keyboard() {
  return (
    <div className="rounded-xl bg-muted/50 p-3 sm:p-4" aria-hidden="true">
      <div className="space-y-1.5">
        {rows.map((row, i) => (
          <div key={row} className="flex justify-center gap-1" style={{ paddingLeft: `${i * 0.75}rem` }}>
            {row.split("").map((k) => {
              const home = i === 1 && k !== "G" && k !== "H";
              return (
                <div
                  key={k}
                  className={cn(
                    "relative flex h-8 w-7 items-center justify-center overflow-hidden rounded-md border text-xs font-medium sm:h-10 sm:w-10 sm:text-sm",
                    home ? "border-foreground/30 bg-background text-foreground" : "border-border bg-background/60 text-muted-foreground"
                  )}
                >
                  {k}
                  {(k === "F" || k === "J") && <span className="absolute bottom-1.5 h-0.5 w-2 rounded bg-foreground/60" />}
                  <span className={cn("absolute inset-x-0 bottom-0 h-1", fingerFor(k).color)} />
                </div>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center pt-0.5">
          <div className="h-8 w-40 rounded-md border border-border bg-background/60 sm:h-10 sm:w-56" />
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {fingers.map((f) => (
          <li key={f.name} className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", f.color)} />
            {f.name}
          </li>
        ))}
        <li>Thumbs: space</li>
      </ul>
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

const steps = [
  {
    title: "Put your fingers on the home row",
    description: "Left hand on A S D F, right hand on J K L ;. Feel for the bumps on F and J without looking.",
    body: (
      <div className="space-y-5">
        <Keyboard />
        <p className="text-sm text-muted-foreground">
          Each finger reaches only the keys in its colour, then returns to the home row. Keep your eyes on the screen.
        </p>
      </div>
    ),
  },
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

export default function TypingOnboarding({ isOpen, onClose }: TypingOnboardingProps) {
  const [step, setStep] = useState(0);
  const last = step === steps.length - 1;

  const close = () => {
    onClose();
    setStep(0);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-xl gap-0 p-6 sm:p-8">
        <p className="text-sm text-muted-foreground tabular-nums">
          Step {step + 1} of {steps.length}
        </p>
        <DialogTitle className="mt-2 text-xl font-semibold leading-snug">{steps[step].title}</DialogTitle>
        <DialogDescription className="mt-2 text-muted-foreground">{steps[step].description}</DialogDescription>

        <div className="mt-6 min-h-[18rem]">{steps[step].body}</div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
          <div className="flex gap-1.5" aria-hidden="true">
            {steps.map((_, i) => (
              <span
                key={i}
                className={cn("h-1.5 rounded-full transition-all", i === step ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30")}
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
            <Button onClick={() => (last ? close() : setStep(step + 1))}>{last ? "Start practising" : "Next"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
