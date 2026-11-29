"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Sparkles, PenTool, Wand2, Loader2, CheckCircle2, ArrowRight, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface Evaluation {
  taskResponseScore: number;
  coherenceScore: number;
  lexicalScore: number;
  grammarScore: number;
  overallBand: number;
  feedback: string;
  suggestions: string[];
}

interface Rewrite {
  rewrittenEssay: string;
  changes: Array<{ original: string; improved: string; reason: string }>;
}

const CRITERIA: Array<{ key: keyof Evaluation; label: string; box: string; color: string }> = [
  { key: "taskResponseScore", label: "Task Response", box: "bg-[#F1F6FC] dark:bg-sky-950/40", color: "text-[#3572C6] dark:text-sky-400" },
  { key: "coherenceScore", label: "Coherence & Cohesion", box: "bg-[#FFF4D2] dark:bg-amber-950/40", color: "text-[#D97706] dark:text-amber-400" },
  { key: "lexicalScore", label: "Lexical Resource", box: "bg-[#F1F6FC] dark:bg-purple-950/40", color: "text-[#234C88] dark:text-purple-400" },
  { key: "grammarScore", label: "Grammar Range & Accuracy", box: "bg-[#E8F5E9] dark:bg-emerald-950/40", color: "text-[#2E7D32] dark:text-emerald-400" },
];

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-background dark:bg-input/30 px-3 text-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** POST JSON and return the body, or throw with the API's error message (402 = out of credits). */
async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong. Please try again."), { status: res.status });
  return data as T;
}

export default function WritingLabPage() {
  const [taskType, setTaskType] = useState("Task 2");
  const [promptText, setPromptText] = useState("");
  const [essayText, setEssayText] = useState("");
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [targetBand, setTargetBand] = useState("8");

  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [rewrite, setRewrite] = useState<Rewrite | null>(null);
  const [busy, setBusy] = useState<"eval" | "rewrite" | null>(null);
  const [error, setError] = useState<{ message: string; status?: number } | null>(null);

  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;
  const minWords = taskType === "Task 1" ? 150 : 250;
  const payload = { essayText, taskType, promptText: promptText || undefined, language };

  const run = async (kind: "eval" | "rewrite") => {
    setBusy(kind);
    setError(null);
    try {
      if (kind === "eval") {
        const { evaluation } = await postJson<{ evaluation: Evaluation }>("/api/ai/writing-eval", payload);
        setEvaluation(evaluation);
        setRewrite(null);
      } else {
        const { rewrite } = await postJson<{ rewrite: Rewrite }>("/api/ai/writing-rewrite", { ...payload, targetBand: Number(targetBand) });
        setRewrite(rewrite);
      }
    } catch (e) {
      setError({ message: (e as Error).message, status: (e as { status?: number }).status });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-6 md:py-10 max-w-6xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <Badge className="bg-primary/10 text-primary border border-primary/20 px-4 py-1.5 text-xs font-bold rounded-full inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>AI Examiner · Band Score in Seconds</span>
          </Badge>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-tight">
            IELTS Writing <span className="text-transparent bg-clip-text bg-gradient-primary">Lab</span>
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-medium">
            Paste your essay for an examiner-style band score on all four criteria, then see exactly how a Band 8 version would read.
          </p>
        </div>

        {/* Essay form */}
        <section className="rounded-[32px] p-5 sm:p-8 bg-card border-2 border-border shadow-xl space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Task</span>
              <select value={taskType} onChange={(e) => setTaskType(e.target.value)} className={selectClass}>
                <option>Task 2</option>
                <option>Task 1</option>
              </select>
            </label>
            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Question (optional)</span>
              <input
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                maxLength={500}
                placeholder="e.g. Some people think university education should be free. Discuss both views."
                className={selectClass}
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="flex items-center justify-between text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Your essay
              <span className={cn("normal-case tracking-normal", wordCount >= minWords ? "text-emerald-600 dark:text-emerald-400" : "")}>
                {wordCount} / {minWords}+ words
              </span>
            </span>
            <Textarea
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              maxLength={10000}
              placeholder="Paste or type your essay here…"
              className="min-h-64 rounded-2xl text-base leading-relaxed"
            />
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="group" aria-label="Feedback language">
              <Languages className="w-4 h-4 text-muted-foreground" />
              {(["en", "bn"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLanguage(l)}
                  aria-pressed={language === l}
                  className={cn(
                    "px-3 h-9 rounded-xl text-xs font-bold border transition-colors",
                    language === l ? "bg-primary/10 text-primary border-primary/30" : "border-border text-muted-foreground hover:bg-muted"
                  )}
                >
                  {l === "en" ? "English feedback" : "বাংলা feedback"}
                </button>
              ))}
            </div>
            <Button
              onClick={() => run("eval")}
              disabled={busy !== null || essayText.trim().length < 20}
              className="bg-gradient-primary hover:bg-gradient-primary-hover text-white font-extrabold text-sm uppercase tracking-wider h-12 px-6 rounded-2xl shadow-xl shadow-primary/25"
            >
              {busy === "eval" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <PenTool className="w-4 h-4 mr-2" />}
              Get Band Score · 1 credit
            </Button>
          </div>

          {error && (
            <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive p-4 text-sm font-semibold flex flex-wrap items-center gap-3">
              {error.message}
              {error.status === 402 && (
                <Link href="/pricing" className="underline inline-flex items-center gap-1">
                  See plans <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          )}
        </section>

        {/* Evaluation */}
        {evaluation && (
          <section className="rounded-[32px] p-5 sm:p-8 bg-card border-2 border-border shadow-xl space-y-6" aria-live="polite">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Overall band</p>
                <p className="text-5xl sm:text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-primary">
                  {evaluation.overallBand.toFixed(1)}
                </p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-1 sm:max-w-2xl">
                {CRITERIA.map((c) => (
                  <div key={c.key} className={cn("rounded-2xl p-3", c.box)}>
                    <p className={cn("text-2xl font-black", c.color)}>{Number(evaluation[c.key]).toFixed(1)}</p>
                    <p className="text-xs font-semibold text-foreground/80">{c.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-extrabold text-lg mb-2">Examiner feedback</h2>
              <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{evaluation.feedback}</p>
            </div>

            {evaluation.suggestions?.length > 0 && (
              <ul className="space-y-2">
                {evaluation.suggestions.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
            )}

            {/* Rewriter CTA */}
            <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-extrabold">See your essay at a higher band</p>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">Same ideas, examiner-level language — with every upgrade explained.</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select value={targetBand} onChange={(e) => setTargetBand(e.target.value)} className={cn(selectClass, "w-28")} aria-label="Target band">
                  {["7", "7.5", "8", "8.5", "9"].map((b) => (
                    <option key={b} value={b}>Band {b}</option>
                  ))}
                </select>
                <Button
                  onClick={() => run("rewrite")}
                  disabled={busy !== null}
                  className="bg-gradient-primary hover:bg-gradient-primary-hover text-white font-extrabold h-10 px-4 rounded-xl"
                >
                  {busy === "rewrite" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
                  Rewrite · 1 credit
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Rewrite */}
        {rewrite && (
          <section className="grid grid-cols-1 lg:grid-cols-5 gap-6" aria-live="polite">
            <div className="lg:col-span-3 rounded-[32px] p-5 sm:p-8 bg-card border-2 border-border shadow-xl">
              <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-3 py-1 font-bold text-xs rounded-full mb-4">
                Band {targetBand} version
              </Badge>
              <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line">{rewrite.rewrittenEssay}</p>
            </div>
            <div className="lg:col-span-2 rounded-[32px] p-5 sm:p-6 bg-card border-2 border-border shadow-xl space-y-3">
              <h2 className="font-extrabold text-lg">Key upgrades</h2>
              {rewrite.changes.map((c, i) => (
                <div key={i} className="rounded-2xl border border-border/60 p-3 space-y-1">
                  <p className="text-xs line-through text-muted-foreground">{c.original}</p>
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{c.improved}</p>
                  <p className="text-xs text-muted-foreground">{c.reason}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
