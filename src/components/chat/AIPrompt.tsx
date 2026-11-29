"use client";

/**
 * @author: @kokonutui
 * @description: AI Prompt Input
 * @version: 1.0.0
 * @date: 2025-06-26
 * @license: MIT
 * @website: https://kokonutui.com
 * @github: https://github.com/kokonut-labs/kokonutui
 */

import { ArrowRight, Paperclip } from "lucide-react";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAutoResizeTextarea } from "@/hooks/use-auto-resize-textarea";
import Image from "next/image";

const MODEL_ICONS: Record<string, React.ReactNode> = {
  "Gemini 2.5 Flash": (
    <svg
      height="1em"
      style={{ flex: "none", lineHeight: "1" }}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg">
      <title>Gemini</title>
      <defs>
        <linearGradient
          id="lobe-icons-gemini-fill"
          x1="0%"
          x2="68.73%"
          y1="100%"
          y2="30.395%">
          <stop offset="0%" stopColor="#1C7DFF" />
          <stop offset="52.021%" stopColor="#1C69FF" />
          <stop offset="100%" stopColor="#F0DCD6" />
        </linearGradient>
      </defs>
      <path
        d="M12 24A14.304 14.304 0 000 12 14.304 14.304 0 0012 0a14.305 14.305 0 0012 12 14.305 14.305 0 00-12 12"
        fill="url(#lobe-icons-gemini-fill)"
        fillRule="nonzero"
      />
    </svg>
  ),
};

interface AIPromptProps {
  onSend?: (value: string) => void;
  disabled?: boolean;
}

export default function AI_Prompt({ onSend, disabled }: AIPromptProps) {
  const [value, setValue] = useState("");
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 72,
    maxHeight: 300,
  });
  const selectedModel = "Gemini 2.5 Flash"; // Fixed model - no dropdown

  const handleSend = () => {
    if (value.trim() && onSend && !disabled) {
      onSend(value);
      setValue("");
      adjustHeight(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full py-4 px-2">
      <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-1.5 pt-4">
        <div className="flex items-center gap-2 mb-2.5 mx-2">
          <div className="flex-1 flex items-center gap-2">
            <Image
              src="/assets/chat-bot.png"
              alt="Chat Bot"
              width={25}
              height={30}
            />
            <h3 className="text-black dark:text-white/90 text-xs tracking-tighter font-medium">
              Monica Virtual AI Assistant
            </h3>
          </div>
        </div>
        <div className="relative">
          <div className="relative flex flex-col">
            <div className="overflow-y-auto" style={{ maxHeight: "400px" }}>
              <Textarea
                id="ai-input-15"
                value={value}
                placeholder={disabled ? "Monica is thinking..." : "What can I do for you?"}
                disabled={disabled}
                className={cn(
                  "w-full rounded-xl rounded-b-none px-4 py-3 bg-black/5 dark:bg-white/5 border-none dark:text-white placeholder:text-black/70 dark:placeholder:text-white/70 resize-none focus-visible:ring-0 focus-visible:ring-offset-0 transition-opacity",
                  "min-h-[72px]",
                  disabled && "opacity-50"
                )}
                ref={textareaRef}
                onKeyDown={handleKeyDown}
                onChange={(e) => {
                  setValue(e.target.value);
                  adjustHeight();
                }}
              />
            </div>

            <div className="h-14 bg-black/5 dark:bg-white/5 rounded-b-xl flex items-center">
              <div className="absolute left-3 right-3 bottom-3 flex items-center justify-between w-[calc(100%-24px)]">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 h-8 pl-1 pr-2 text-[10px] sm:text-xs rounded-md dark:text-white font-medium opacity-70">
                    <div className="flex items-center gap-1.5">
                      {MODEL_ICONS[selectedModel]}
                      {selectedModel}
                    </div>
                  </div>
                  <div className="h-4 w-px bg-black/10 dark:bg-white/10 mx-0.5" />
                  <label
                    className={cn(
                      "rounded-lg p-2 bg-black/5 dark:bg-white/5 cursor-pointer transition-colors",
                      "hover:bg-black/10 dark:hover:bg-white/10 focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-blue-500",
                      "text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white",
                      disabled && "cursor-not-allowed opacity-50"
                    )}
                    aria-label="Attach file">
                    <input type="file" className="hidden" disabled={disabled} />
                    <Paperclip className="w-4 h-4" />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleSend}
                  className={cn(
                    "rounded-lg p-2 bg-black/5 dark:bg-white/5 transition-all duration-200",
                    "hover:bg-black/10 dark:hover:bg-white/10 focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-blue-500",
                    (disabled || !value.trim()) && "cursor-not-allowed opacity-50"
                  )}
                  aria-label="Send message"
                  disabled={disabled || !value.trim()}>
                  <ArrowRight
                    className={cn(
                      "w-4 h-4 dark:text-white transition-all duration-200",
                      value.trim() && !disabled ? "opacity-100 scale-110" : "opacity-30 scale-100"
                    )}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
