"use client";

import { useState, useRef, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import Lottie from "lottie-react";
import chatBotLottie from "../../public/chatbot.json";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import AI_Prompt from "./kokonutui/ai-prompt";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { History, Trash2, Plus, ArrowLeft, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";

interface Message {
  role: "user" | "model";
  content: string;
}

interface ChatSession {
  _id: string;
  title?: string;
  updatedAt: string;
}

export default function MonicaChat() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "Hello! I'm Monica, your IELTS assistant. How can I help you today?",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatSession[]>([]);
  const [view, setView] = useState<"chat" | "history">("chat");
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const fetchHistory = async () => {
    if (!session?.user) return;
    setIsLoadingHistory(true);
    try {
      const res = await fetch("/api/chat");
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch history error:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const loadSession = async (id: string) => {
    setIsTyping(true);
    try {
      const res = await fetch(`/api/chat/${id}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setMessages(data);
        setSessionId(id);
        setView("chat");
      }
    } catch (error) {
      console.error("Load session error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = async () => {
    if (!sessionId) {
      setMessages([
        {
          role: "model",
          content: "Hello! I'm Monica, your IELTS assistant. How can I help you today?",
        },
      ]);
      return;
    }

    if (confirm("Are you sure you want to clear this chat? This will delete the session history.")) {
      try {
        await fetch(`/api/chat/${sessionId}`, { method: "DELETE" });
        setMessages([
          {
            role: "model",
            content: "Hello! I'm Monica, your IELTS assistant. How can I help you today?",
          },
        ]);
        setSessionId(null);
        fetchHistory();
      } catch (error) {
        console.error("Delete session error:", error);
      }
    }
  };

  const deleteFromHistory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this chat session?")) {
      try {
        await fetch(`/api/chat/${id}`, { method: "DELETE" });
        setHistory((prev) => prev.filter((s) => s._id !== id));
        if (sessionId === id) {
          setSessionId(null);
          setMessages([
            {
              role: "model",
              content: "Hello! I'm Monica, your IELTS assistant. How can I help you today?",
            },
          ]);
        }
      } catch (error) {
        console.error("Delete history error:", error);
      }
    }
  };

  const handleSendMessage = async (val: string) => {
    if (!val.trim()) return;

    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    const userMessage: Message = { role: "user", content: val };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsTyping(true);

    try {
      const apiHistory = updatedMessages
        .filter((_, i) => i > 0)
        .map((m) => ({
          role: m.role,
          parts: [{ text: m.content }],
        }));

      const askRes = await fetch("/api/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: val, history: apiHistory }),
      });
      const askData = await askRes.json();
      if (!askRes.ok) throw new Error(askData.error || "Chat request failed");
      const response: string = askData.text;

      const botMessage: Message = { role: "model", content: response };
      const finalMessages = [...updatedMessages, botMessage];
      setMessages(finalMessages);

      if (session?.user) {
        const syncRes = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            messages: finalMessages, 
            sessionId: sessionId || undefined 
          }),
        });
        const syncData = await syncRes.json();
        if (syncData.sessionId) setSessionId(syncData.sessionId);
      }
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
        <button 
          type="button" 
          aria-label="Open Monica AI Assistant" 
          className="cursor-pointer fixed -right-10 -bottom-8 md:-right-14 md:-bottom-10 w-32 h-32 md:w-40 md:h-40 bg-gradient-primary rounded-full z-50 transition-all duration-300 hover:scale-110 active:scale-95 group shadow-xl border-none p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <div className="flex flex-col items-center absolute top-4 left-4 right-10 bottom-10 md:top-6 md:left-6 md:right-16 md:bottom-16 gap-1 animate-collapsible-down transition-transform duration-300 group-hover:-translate-y-1">
            <div className="relative" aria-hidden="true">
                <Lottie
                    animationData={chatBotLottie}
                    loop={true}
                    aria-hidden="true"
                    role="presentation"
                    className="h-12 w-12 md:h-16 md:w-16 pointer-events-none"
                />
                <div className="absolute top-1 right-1 md:top-2 md:right-2 w-2.5 h-2.5 md:w-3.5 md:h-3.5 bg-green-500 rounded-full border-2 border-white animate-pulse shadow-sm" />
            </div>
            <Badge className="text-[10px] md:text-xs bg-white/20 backdrop-blur-md text-white border-white/30 group-hover:bg-white/40 px-1.5 md:px-2 py-0">
              Monica Ai
            </Badge>
          </div>
        </button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md md:max-w-lg lg:max-w-xl flex flex-col h-full p-0 gap-0">
        <SheetHeader className="p-4 sm:p-6 border-b border-border bg-background/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center justify-between gap-4">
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
                <SheetTitle className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Monica AI Assistant
                </SheetTitle>
                <SheetDescription className="text-xs sm:text-sm font-medium">
                  Your Personal IELTS Expert
                </SheetDescription>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <SheetClose asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </Button>
              </SheetClose>
              {view === "chat" ? (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setView("history");
                      fetchHistory();
                    }}
                    title="History"
                    className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10"
                  >
                    <History className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleClearChat}
                    title="Clear Chat"
                    className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setView("chat")}
                  className="gap-2 text-muted-foreground hover:text-primary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
              )}
            </div>
          </div>
        </SheetHeader>

        <div 
            ref={scrollRef}

            className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 h-[calc(100vh-180px)]"
        >
          {view === "history" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recent Sessions</h3>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    setSessionId(null);
                    setMessages([{
                      role: "model",
                      content: "Hello! I'm Monica, your IELTS assistant. How can I help you today?",
                    }]);
                    setView("chat");
                  }}
                  className="h-8 gap-2 border-primary/20 hover:bg-primary/5 text-primary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Chat
                </Button>
              </div>

              {isLoadingHistory ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm">Loading your chat history...</p>
                </div>
              ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3 text-muted-foreground text-center">
                  <div className="p-4 bg-muted rounded-full">
                    <History className="h-8 w-8 opacity-20" />
                  </div>
                  <p className="text-sm">No chat history found.</p>
                  <Button variant="link" onClick={() => setView("chat")} className="text-primary hover:no-underline">Start a new conversation</Button>
                </div>
              ) : (
                <div className="grid gap-2">
                  {history.map((session) => (
                    <div
                      key={session._id}
                      onClick={() => loadSession(session._id)}
                      className={cn(
                        "group relative flex flex-col p-4 rounded-xl border border-transparent transition-all duration-200 cursor-pointer overflow-hidden",
                        sessionId === session._id 
                          ? "bg-primary/10 border-primary/30" 
                          : "bg-muted/50 hover:bg-muted border-border/50 hover:border-border"
                      )}
                    >
                      <div className="flex justify-between items-start gap-4 pr-10">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm truncate text-foreground group-hover:text-primary transition-colors">
                            {session.title || "Untitled Conversation"}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(session.updatedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => deleteFromHistory(session._id, e)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all rounded-lg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      
                      {sessionId === session._id && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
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
            </>
          )}
        </div>

        {view === "chat" && (
          <SheetFooter className="p-4 bg-background/50 backdrop-blur-sm border-t border-border">
            <div className="w-full">
              <AI_Prompt onSend={handleSendMessage} disabled={isTyping} />
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
