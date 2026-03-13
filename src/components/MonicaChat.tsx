"use client";

import { useState, useRef, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetTrigger } from "@/components/ui/sheet";
import Lottie from "lottie-react";
import chatBotLottie from "../../public/chatbot.json";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import AI_Prompt from "./kokonutui/ai-prompt";
import { getGeminiResponse } from "@/lib/gemini";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "model";
  content: string;
}

export default function MonicaChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "Hello! I'm Monica, your IELTS assistant. How can I help you today?",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (val: string) => {
    if (!val.trim()) return;

    const userMessage: Message = { role: "user", content: val };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Gemini history must alternate user/model and usually start with user.
      // We'll skip the initial welcome message from the history sent to the API.
      const apiHistory = messages
        .filter((_, i) => i > 0) // Skip the initial "Hello" message
        .map((m) => ({
          role: m.role,
          parts: [{ text: m.content }],
        }));

      const response = await getGeminiResponse(val, apiHistory);
      
      const botMessage: Message = { role: "model", content: response };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Gemini Error:", error);
      const isApiKeyError = error instanceof Error && error.message.includes("API_KEY_INVALID");
      const errorMessage = isApiKeyError
        ? "Invalid API Key. Please check your configuration."
        : "I'm having trouble connecting right now. Please try again later.";
      
      setMessages((prev) => [
        ...prev,
        { role: "model", content: `**Error:** ${errorMessage}` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <div className="cursor-pointer fixed -right-14 -bottom-14 w-40 h-40 bg-gradient-primary rounded-full z-50 transition-all duration-300 hover:scale-110 active:scale-95 group shadow-xl">
          <div className="flex flex-col items-center absolute top-6 left-6 right-16 bottom-16 gap-1 animate-collapsible-down transition-transform duration-300 group-hover:-translate-y-1">
            <div className="relative">
                <Lottie
                    animationData={chatBotLottie}
                    loop={true}
                    className="h-16 w-16"
                />
                <div className="absolute top-2 right-2 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white animate-pulse shadow-sm" />
            </div>
            <Badge className="text-xs bg-white/20 backdrop-blur-md text-white border-white/30 group-hover:bg-white/40 px-2 py-0">
              Monica Ai
            </Badge>
          </div>
        </div>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md md:max-w-lg lg:max-w-xl flex flex-col h-full p-0 gap-0">
        <SheetHeader className="p-6 border-b border-border bg-background/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
                <Image
                    src="/assets/chat-bot.png"
                    alt="Chat Bot"
                    width={48}
                    height={48}
                    className="rounded-full bg-blue-100 dark:bg-blue-900/30 p-1"
                />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
            </div>
            <div>
              <SheetTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Monica AI Assistant
              </SheetTitle>
              <SheetDescription className="text-sm font-medium">
                Your Personal IELTS Expert
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div 
            ref={scrollRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 h-[calc(100vh-180px)]"
        >
          {messages.map((message, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={index}
              className={cn(
                "flex w-full",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm transition-all duration-200",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-none hover:shadow-md"
                    : "bg-muted text-foreground rounded-tl-none border border-border/50 hover:border-border"
                )}
              >
                {message.role === "model" ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none 
                    prose-p:leading-relaxed prose-p:mb-4 
                    prose-li:my-1 prose-ul:my-2 prose-ol:my-2
                    prose-strong:text-foreground prose-strong:font-bold
                    prose-headings:mb-3 prose-headings:mt-6 first:prose-headings:mt-0">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                )}
              </div>
            </motion.div>
          ))}
          
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex justify-start"
              >
                <div className="bg-muted text-foreground rounded-2xl rounded-tl-none px-4 py-3 border border-border/50 shadow-sm">
                  <div className="flex gap-1.5 items-center">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="w-1.5 h-1.5 bg-blue-500 rounded-full"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                      className="w-1.5 h-1.5 bg-blue-500 rounded-full"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                      className="w-1.5 h-1.5 bg-blue-500 rounded-full"
                    />
                    <span className="ml-2 text-xs font-medium text-muted-foreground animate-pulse">Monica is thinking...</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <SheetFooter className="p-4 bg-background/50 backdrop-blur-sm border-t border-border">
          <div className="w-full">
            <AI_Prompt onSend={handleSendMessage} disabled={isTyping} />
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
