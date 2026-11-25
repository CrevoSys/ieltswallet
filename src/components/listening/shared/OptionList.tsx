"use client";

import type { Option } from "@/lib/listening/schema";
import { cn } from "@/lib/utils";

/** Radio (single) or checkbox (multi) list of lettered options. */
export default function OptionList({
  name,
  options,
  selected,
  onToggle,
  multi,
  disabledKeys,
  label,
}: {
  name: string;
  options: Option[];
  selected: string[];
  onToggle: (key: string) => void;
  multi?: boolean;
  disabledKeys?: string[];
  label: string;
}) {
  return (
    <div role={multi ? "group" : "radiogroup"} aria-label={label} className="space-y-1.5">
      {options.map((o) => {
        const on = selected.includes(o.key);
        const off = !on && disabledKeys?.includes(o.key);
        return (
          <label
            key={o.key}
            className={cn(
              "flex items-start gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40",
              on ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50",
              off && "opacity-50 cursor-not-allowed"
            )}
          >
            <input
              type={multi ? "checkbox" : "radio"}
              name={name}
              className="sr-only"
              checked={on}
              disabled={off}
              onChange={() => onToggle(o.key)}
            />
            <span
              className={cn(
                "w-6 h-6 shrink-0 flex items-center justify-center text-xs font-black",
                multi ? "rounded-md" : "rounded-full",
                on ? "bg-primary text-white" : "bg-muted text-foreground"
              )}
            >
              {o.key}
            </span>
            <span className="pt-0.5 text-sm font-medium text-foreground">{o.text}</span>
          </label>
        );
      })}
    </div>
  );
}
