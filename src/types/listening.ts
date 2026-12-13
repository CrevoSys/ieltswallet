import { z } from "zod";
import { findQuote, splitTranscript } from "@/lib/ielts/transcript";

// Zod schemas are the source of truth; the TS types below are inferred from them.
// Shape and examples: README → "How to add a real test".

export const BOOKS = Array.from({ length: 21 }, (_, i) => 1 + i); // Cambridge 1–21
export const TESTS = [1, 2, 3, 4];
/** Reading and listening cover the same books. */
export const READING_BOOKS = BOOKS;

/** Year each Cambridge IELTS book came out. */
export const BOOK_YEAR: Record<number, number> = {
  1: 1996, 2: 2000, 3: 2002, 4: 2005, 5: 2006, 6: 2007, 7: 2009, 8: 2011, 9: 2013, 10: 2015, 11: 2016,
  12: 2017, 13: 2018, 14: 2019, 15: 2020, 16: 2021, 17: 2022, 18: 2023, 19: 2024, 20: 2025, 21: 2026,
};
export const PARTS = [1, 2, 3, 4];

// 41–42: Cambridge 1 has tests with 41 (reading, listening) and 42 (listening) questions.
const id = z.number().int().min(1).max(42);
/** Accepted alternatives, e.g. ["15", "15th", "fifteen"]. */
const accepted = z.array(z.string().min(1)).min(1);
/** "A some text" or, for matching headings, "iv some text": the first word is what the user picks. */
const lettered = z.string().regex(/^([A-Z]|[ivx]+)(\s|$)/, 'must start with a capital letter or roman numeral, e.g. "A Library" or "iv Two goals"');
const letters = z.array(lettered).min(2);
const base = { instruction: z.string().min(1), title: z.string().optional() };

export const NoteCompletionSchema = z.object({
  type: z.literal("note-completion"),
  ...base,
  content: z.string().min(1),
  /** Draw blank-line-separated steps of content as boxes joined by arrows. */
  flowchart: z.boolean().optional(),
  /** Diagram shown above the notes ("Label the diagram"). */
  image: z.string().min(1).optional(),
  /** Reading "complete the summary using the list of words": {{n}} becomes a letter dropdown over these options. */
  options: letters.optional(),
  answers: z.record(z.string(), accepted),
});

export const TableCompletionSchema = z.object({
  type: z.literal("table-completion"),
  ...base,
  columns: z.array(z.string()).min(1),
  rows: z.array(z.array(z.string())).min(1),
  answers: z.record(z.string(), accepted),
});

export const McqSchema = z.object({
  type: z.literal("mcq"),
  ...base,
  questions: z.array(z.object({ id, text: z.string().min(1), options: letters, answer: accepted })).min(1),
});

/** Reading TRUE/FALSE/NOT GIVEN, or YES/NO/NOT GIVEN when yesNo is set. Answers are the full words. */
export const TfngSchema = z.object({
  type: z.literal("tfng"),
  ...base,
  yesNo: z.boolean().optional(),
  questions: z.array(z.object({ id, text: z.string().min(1), answer: accepted })).min(1),
});

export const CheckboxSchema = z.object({
  type: z.literal("checkbox"),
  ...base,
  /** One id per letter, or a single id when the book gives "choose TWO" one question number. */
  ids: z.array(id).min(1),
  max: z.number().int().min(2),
  text: z.string().optional(),
  options: letters,
  answer: accepted,
});

const lettersQuestions = z.array(z.object({ id, text: z.string().min(1), answer: accepted })).min(1);

export const MatchingSchema = z.object({
  type: z.literal("matching"),
  ...base,
  optionsTitle: z.string().optional(),
  /** Draw the questions as boxed steps joined by arrows, under the title. */
  flowchart: z.boolean().optional(),
  /** A last flowchart box with no question, e.g. "Investigate the findings." */
  flowchartEnd: z.string().optional(),
  options: letters,
  questions: lettersQuestions,
});

export const MapSchema = z.object({
  type: z.literal("map"),
  ...base,
  image: z.string().min(1),
  options: letters,
  questions: lettersQuestions,
});

export type NoteCompletionGroup = z.infer<typeof NoteCompletionSchema>;
export type TableCompletionGroup = z.infer<typeof TableCompletionSchema>;
export type McqGroup = z.infer<typeof McqSchema>;
export type CheckboxGroup = z.infer<typeof CheckboxSchema>;
export type MatchingGroup = z.infer<typeof MatchingSchema>;
export type MapGroup = z.infer<typeof MapSchema>;
export type TfngGroup = z.infer<typeof TfngSchema>;
export type KnownGroup = NoteCompletionGroup | TableCompletionGroup | McqGroup | CheckboxGroup | MatchingGroup | MapGroup | TfngGroup;
/** A group whose "type" has no renderer; the page shows a warning box for it instead of failing the whole test. */
export type UnknownGroup = { type: string; unknown: true };
export type Group = KnownGroup | UnknownGroup;

const BY_TYPE = {
  "note-completion": NoteCompletionSchema,
  "table-completion": TableCompletionSchema,
  mcq: McqSchema,
  checkbox: CheckboxSchema,
  matching: MatchingSchema,
  map: MapSchema,
  tfng: TfngSchema,
};

// Dispatch on "type" by hand so a broken group reports its own field errors, not a vague union error.
export const GroupSchema = z.unknown().transform((g, ctx): Group => {
  const type = (g as { type?: unknown } | null)?.type;
  const schema = BY_TYPE[type as keyof typeof BY_TYPE];
  if (!schema) {
    if (typeof type !== "string") ctx.addIssue({ code: "custom", path: ["type"], message: 'missing "type"' });
    return { type: String(type), unknown: true };
  }
  const r = schema.safeParse(g);
  if (r.success) return r.data;
  for (const i of r.error.issues) ctx.addIssue({ code: "custom", path: i.path, message: i.message });
  return z.NEVER;
});

export const PartSchema = z.object({
  part: z.number().int().min(1).max(4),
  audioUrl: z.string().optional(),
  transcript: z.string().min(1).optional(),
  /** Start second of each transcript sentence (see splitTranscript); filled by scripts/align-transcript.py. */
  cues: z.array(z.number().min(0)).optional(),
  /** Question number → words from the transcript sentence that gives the answer. */
  answerQuotes: z.record(z.string(), z.string().min(1)).optional(),
  groups: z.array(GroupSchema).min(1),
});
export type Part = z.infer<typeof PartSchema>;

const PLACEHOLDER = /\{\{(\d+)\}\}/g;
export const placeholdersIn = (s: string) => [...s.matchAll(PLACEHOLDER)].map((m) => Number(m[1]));

export const isKnown = (g: Group): g is KnownGroup => !("unknown" in g);

/** Question numbers a group asks, in screen order. */
export function groupIds(g: Group): number[] {
  if (!isKnown(g)) return [];
  switch (g.type) {
    case "note-completion":
      return placeholdersIn(g.content);
    case "table-completion":
      return g.rows.flat().flatMap(placeholdersIn);
    case "checkbox":
      return g.ids;
    default:
      return g.questions.map((q) => q.id);
  }
}

export const TestSchema = z
  .object({
    book: z.number().int().min(1).max(21),
    test: z.number().int().min(1).max(4),
    parts: z.array(PartSchema).length(4),
  })
  .superRefine((t, ctx) => {
    const seen = new Set<number>();
    t.parts.forEach((p, pi) => {
      const sentences = p.transcript ? splitTranscript(p.transcript) : [];
      if (p.cues && p.cues.length !== sentences.length)
        ctx.addIssue({ code: "custom", path: ["parts", pi, "cues"], message: `${p.cues.length} cues for ${sentences.length} transcript sentences` });
      const partIds = p.groups.flatMap(groupIds);
      for (const [k, q] of Object.entries(p.answerQuotes ?? {})) {
        if (!partIds.includes(Number(k))) ctx.addIssue({ code: "custom", path: ["parts", pi, "answerQuotes", k], message: `question ${k} is not in this part` });
        if (findQuote(sentences, q) < 0) ctx.addIssue({ code: "custom", path: ["parts", pi, "answerQuotes", k], message: `"${q}" is not in the transcript` });
      }
      if (p.part !== pi + 1) ctx.addIssue({ code: "custom", path: ["parts", pi, "part"], message: `expected ${pi + 1}` });
      p.groups.forEach((g, gi) => {
        const path = ["parts", pi, "groups", gi];
        if (!isKnown(g)) return;
        const ids = groupIds(g);
        for (const n of ids) {
          if (seen.has(n)) ctx.addIssue({ code: "custom", path, message: `question ${n} appears twice` });
          seen.add(n);
        }
        if (g.type === "note-completion" || g.type === "table-completion") {
          for (const n of ids)
            if (!g.answers[n]) ctx.addIssue({ code: "custom", path: [...path, "answers", String(n)], message: `no answer for {{${n}}}` });
          for (const k of Object.keys(g.answers))
            if (!ids.includes(Number(k))) ctx.addIssue({ code: "custom", path: [...path, "answers", k], message: `no {{${k}}} in the text` });
        }
        if (g.type === "checkbox") {
          if (g.ids.length !== g.max && g.ids.length !== 1) ctx.addIssue({ code: "custom", path: [...path, "ids"], message: `needs exactly ${g.max} ids (max)` });
          if (g.answer.length !== g.max) ctx.addIssue({ code: "custom", path: [...path, "answer"], message: `needs exactly ${g.max} letters (max)` });
        }
      });
    });
    // 40 questions, except Cambridge 1, whose tests have 40–42.
    const total = Math.max(0, ...seen);
    if (total !== 40 && !(t.book === 1 && total >= 40 && total <= 42))
      ctx.addIssue({ code: "custom", path: ["parts"], message: `expected 40 questions, last is ${total}` });
    const missing = Array.from({ length: total }, (_, i) => i + 1).filter((n) => !seen.has(n));
    if (missing.length) ctx.addIssue({ code: "custom", path: ["parts"], message: `missing questions: ${missing.join(", ")}` });
  });

export type ListeningTest = z.infer<typeof TestSchema>;

/** User answers keyed by question number. A checkbox group stores its letters under its first id. */
export type Answers = Record<string, string | string[]>;
