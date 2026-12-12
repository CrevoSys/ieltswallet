import { z } from "zod";
import { GroupSchema, groupIds, isKnown } from "./listening";

// Reading reuses the listening question groups; a part is one passage. Shape: data/reading/cambridge-21/test-1.json.

/** Paragraphs split on blank lines. A paragraph that is one capital letter ("A") labels the next one. Lines starting "* " are glossary notes. */
export const passageParagraphs = (passage: string) => passage.trim().split(/\n\s*\n/).map((p) => p.trim());

export const ReadingPartSchema = z.object({
  part: z.number().int().min(1).max(3),
  /** Empty when the book prints no title (a question asks for the best one). */
  title: z.string(),
  /** Italic line under the title. */
  subtitle: z.string().optional(),
  /** Picture or map printed with the passage, under the subtitle: /assets/maps/reading/cambridge-N-test-M-part-P.jpg */
  image: z.string().min(1).optional(),
  passage: z.string().min(1),
  /** Question number → exact words from the passage that give the answer; highlighted by "Show answers". */
  answerQuotes: z.record(z.string(), z.string().min(1)).optional(),
  groups: z.array(GroupSchema).min(1),
});
export type ReadingPart = z.infer<typeof ReadingPartSchema>;

export const ReadingTestSchema = z
  .object({
    book: z.number().int().min(1).max(21),
    test: z.number().int().min(1).max(4),
    parts: z.array(ReadingPartSchema).length(3),
  })
  .superRefine((t, ctx) => {
    const seen = new Set<number>();
    t.parts.forEach((p, pi) => {
      if (p.part !== pi + 1) ctx.addIssue({ code: "custom", path: ["parts", pi, "part"], message: `expected ${pi + 1}` });
      const partIds = p.groups.flatMap(groupIds);
      const text = p.passage.toLowerCase();
      for (const [k, q] of Object.entries(p.answerQuotes ?? {})) {
        const path = ["parts", pi, "answerQuotes", k];
        if (!partIds.includes(Number(k))) ctx.addIssue({ code: "custom", path, message: `question ${k} is not in this part` });
        if (!text.includes(q.toLowerCase())) ctx.addIssue({ code: "custom", path, message: `"${q}" is not in the passage` });
      }
      p.groups.forEach((g, gi) => {
        const path = ["parts", pi, "groups", gi];
        if (!isKnown(g)) return;
        const ids = groupIds(g);
        for (const n of ids) {
          if (seen.has(n)) ctx.addIssue({ code: "custom", path, message: `question ${n} appears twice` });
          seen.add(n);
        }
        if (g.type === "note-completion" || g.type === "table-completion") {
          for (const n of ids) if (!g.answers[n]) ctx.addIssue({ code: "custom", path: [...path, "answers", String(n)], message: `no answer for {{${n}}}` });
          for (const k of Object.keys(g.answers))
            if (!ids.includes(Number(k))) ctx.addIssue({ code: "custom", path: [...path, "answers", k], message: `no {{${k}}} in the text` });
        }
      });
    });
    // 40 questions, except Cambridge 1, whose tests have 38–41.
    const total = Math.max(0, ...seen);
    if (total !== 40 && !(t.book === 1 && total >= 38 && total <= 41))
      ctx.addIssue({ code: "custom", path: ["parts"], message: `expected 40 questions, last is ${total}` });
    const missing = Array.from({ length: total }, (_, i) => i + 1).filter((n) => !seen.has(n));
    if (missing.length) ctx.addIssue({ code: "custom", path: ["parts"], message: `missing questions: ${missing.join(", ")}` });
  });

export type ReadingTest = z.infer<typeof ReadingTestSchema>;
