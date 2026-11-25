// Server-only grading. No runtime imports so `node --test` can load it directly.
import type { AnswerKey, Part, Responses } from "./schema";

export interface QuestionResult {
  number: number;
  correct: boolean;
  given: string;
  accepted: string[];
}

export interface GradeResult {
  score: number;
  perQuestion: QuestionResult[];
}

/** trim, lowercase, collapse spaces, drop trailing punctuation, treat 7.30 and 7:30 the same. */
export function normalize(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.,;:!?]+$/, "")
    .replace(/(\d)[.:](\d)/g, "$1:$2")
    .trim();
}

const BLANK = /\{\{(\d+)\}\}/g;

function numbersOf(parts: Part[]): { single: number[]; multi: number[][] } {
  const single: number[] = [];
  const multi: number[][] = [];
  for (const g of parts.flatMap((p) => p.groups)) {
    switch (g.type) {
      case "mcq_multi":
        multi.push(g.numbers);
        break;
      case "mcq_single":
      case "short_answer":
        single.push(...g.questions.map((q) => q.number));
        break;
      case "matching":
      case "map_labelling":
        single.push(...g.items.map((i) => i.number));
        break;
      default: {
        const text =
          g.type === "table_completion" ? g.rows.flat().join(" ")
          : g.type === "sentence_completion" ? g.sentences.join(" ")
          : g.type === "flowchart_completion" ? g.steps.join(" ")
          : g.type === "summary_completion" ? g.paragraph
          : g.content;
        single.push(...[...text.matchAll(BLANK)].map((m) => Number(m[1])));
      }
    }
  }
  return { single, multi };
}

export function grade(parts: Part[], key: AnswerKey, responses: Responses): GradeResult {
  const { single, multi } = numbersOf(parts);
  const results: QuestionResult[] = [];

  for (const n of single) {
    const raw = responses[String(n)];
    const given = typeof raw === "string" ? raw : "";
    const accepted = key[String(n)] ?? [];
    const correct = given.trim() !== "" && accepted.some((a) => normalize(a) === normalize(given));
    results.push({ number: n, correct, given, accepted });
  }

  // "Choose TWO letters": each correct letter earns one mark, in any order; duplicates count once.
  for (const ns of multi) {
    const accepted = [...new Set(ns.flatMap((n) => key[String(n)] ?? []).map((a) => a.trim().toUpperCase()))];
    const raw = ns.map((n) => responses[String(n)]).find(Array.isArray) ?? [];
    const given = [...new Set(raw.map((l) => l.trim().toUpperCase()))].slice(0, ns.length);
    const hits = Math.min(given.filter((l) => accepted.includes(l)).length, ns.length);
    ns.forEach((n, i) => results.push({ number: n, correct: i < hits, given: given.join(", "), accepted }));
  }

  results.sort((a, b) => a.number - b.number);
  return { score: results.filter((r) => r.correct).length, perQuestion: results };
}
