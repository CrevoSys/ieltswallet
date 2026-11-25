import { z } from "zod";

// Zod is the source of truth for listening test content; Mongoose models mirror it.

const qNum = z.number().int().min(1).max(40);
const optionKey = z.string().regex(/^[A-Z]$/, "option key must be one capital letter");

export const OptionSchema = z.object({ key: optionKey, text: z.string().min(1) });

const base = { instruction: z.string().min(1) };

const textGroup = { ...base, title: z.string().optional(), content: z.string().min(1), wordLimit: z.string().optional() };

export const QuestionGroupSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("form_completion"), ...textGroup }),
  z.object({ type: z.literal("note_completion"), ...textGroup }),
  z.object({
    type: z.literal("table_completion"),
    ...base,
    title: z.string().optional(),
    headers: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())).min(1),
  }),
  z.object({ type: z.literal("sentence_completion"), ...base, sentences: z.array(z.string().min(1)).min(1) }),
  z.object({
    type: z.literal("summary_completion"),
    ...base,
    title: z.string().optional(),
    paragraph: z.string().min(1),
    wordBox: z.array(OptionSchema).optional(),
  }),
  z.object({ type: z.literal("flowchart_completion"), ...base, title: z.string().optional(), steps: z.array(z.string().min(1)).min(2) }),
  z.object({
    type: z.literal("mcq_single"),
    ...base,
    questions: z.array(z.object({ number: qNum, text: z.string().min(1), options: z.array(OptionSchema).min(2) })).min(1),
  }),
  z.object({
    type: z.literal("mcq_multi"),
    ...base,
    numbers: z.array(qNum).min(2),
    text: z.string().min(1),
    options: z.array(OptionSchema).min(3),
  }),
  z.object({
    type: z.literal("matching"),
    ...base,
    title: z.string().optional(),
    options: z.array(OptionSchema).min(2),
    items: z.array(z.object({ number: qNum, text: z.string().min(1) })).min(1),
  }),
  z.object({
    type: z.literal("map_labelling"),
    ...base,
    title: z.string().optional(),
    imageUrl: z.string().min(1),
    options: z.array(OptionSchema).min(2),
    items: z.array(z.object({ number: qNum, text: z.string().min(1) })).min(1),
  }),
  z.object({
    type: z.literal("short_answer"),
    ...base,
    wordLimit: z.string().optional(),
    questions: z.array(z.object({ number: qNum, text: z.string().min(1) })).min(1),
  }),
]);

export const PartSchema = z.object({
  partNumber: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  /** Optional audioscript, shown only in practice mode. */
  transcript: z.string().optional(),
  groups: z.array(QuestionGroupSchema).min(1),
});

export const TestSchema = z.object({
  testId: z.string().regex(/^cam\d+-test[1-4]$/, 'testId must look like "cam18-test1"'),
  book: z.number().int().min(1),
  testNumber: z.number().int().min(1).max(4),
  published: z.boolean().optional(),
  parts: z.array(PartSchema).length(4),
});

// { "1": ["Jamieson"], "21": ["B", "D"] }
export const AnswerKeySchema = z.record(z.string().regex(/^([1-9]|[1-3]\d|40)$/), z.array(z.string().min(1)).min(1));

// What the client submits. Strings are bounded so a submission can't be used to stuff the DB.
export const ResponsesSchema = z.record(
  z.string().regex(/^([1-9]|[1-3]\d|40)$/),
  z.union([z.string().max(100), z.array(optionKey).max(5)])
);

export const SubmitSchema = z.object({
  mode: z.enum(["practice", "exam"]),
  responses: ResponsesSchema,
  startedAt: z.number().int().positive(),
});

export type Option = z.infer<typeof OptionSchema>;
export type QuestionGroup = z.infer<typeof QuestionGroupSchema>;
export type QuestionGroupType = QuestionGroup["type"];
export type Part = z.infer<typeof PartSchema>;
export type ListeningTestData = z.infer<typeof TestSchema>;
export type AnswerKey = z.infer<typeof AnswerKeySchema>;
export type Responses = z.infer<typeof ResponsesSchema>;
export type Mode = z.infer<typeof SubmitSchema>["mode"];

const BLANK = /\{\{(\d+)\}\}/g;
const blanksIn = (s: string) => [...s.matchAll(BLANK)].map((m) => Number(m[1]));

/** Question numbers a group asks, in order. */
export function groupNumbers(g: QuestionGroup): number[] {
  switch (g.type) {
    case "form_completion":
    case "note_completion":
      return blanksIn(g.content);
    case "table_completion":
      return g.rows.flat().flatMap(blanksIn);
    case "sentence_completion":
      return g.sentences.flatMap(blanksIn);
    case "summary_completion":
      return blanksIn(g.paragraph);
    case "flowchart_completion":
      return g.steps.flatMap(blanksIn);
    case "mcq_single":
    case "short_answer":
      return g.questions.map((q) => q.number);
    case "mcq_multi":
      return g.numbers;
    case "matching":
    case "map_labelling":
      return g.items.map((i) => i.number);
  }
}

export const partNumbers = (p: Part) => p.groups.flatMap(groupNumbers);

export const isAnswered = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v.length > 0 : Boolean(v && v.trim());
