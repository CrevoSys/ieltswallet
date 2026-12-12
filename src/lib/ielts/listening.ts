// Answer checking + band conversion. Runs in the browser; no runtime imports so `node --test` can load it.
import type { Answers, Group } from "@/types/listening";

/** Case-insensitive, trimmed, inner spaces collapsed, trailing full stop ignored. */
export const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ").replace(/\.+$/, "").trim();

export const isCorrect = (given: string | undefined, accepted: string[]) =>
  !!given && normalize(given) !== "" && accepted.some((a) => normalize(a) === normalize(given));

export interface QuestionResult {
  id: number;
  given: string;
  correct: string;
  right: boolean;
}

const str = (v: Answers[string] | undefined) => (typeof v === "string" ? v : "");

function gradeGroup(g: Group, answers: Answers): QuestionResult[] {
  const one = (id: number, accepted: string[]): QuestionResult => {
    const given = str(answers[id]);
    return { id, given, correct: accepted.join(" / "), right: isCorrect(given, accepted) };
  };
  switch (g.type) {
    case "note-completion":
    case "table-completion": {
      const { answers: key } = g as Extract<Group, { answers: unknown }>;
      return Object.keys(key).map((n) => one(Number(n), key[n]));
    }
    case "mcq":
    case "matching":
    case "map":
    case "tfng":
      return (g as Extract<Group, { questions: unknown }>).questions.map((q) => one(q.id, q.answer));
    case "checkbox": {
      // "Choose TWO letters": one mark per correct letter, any order; the first `hits` ids get the marks.
      const c = g as Extract<Group, { type: "checkbox" }>;
      const raw = answers[c.ids[0]];
      const picked = [...new Set(Array.isArray(raw) ? raw : [])].slice(0, c.max);
      const key = c.answer.map((a) => a.trim().toUpperCase());
      const hits = picked.filter((l) => key.includes(l)).length;
      // One question number for TWO letters (old books): the mark needs every letter.
      const all = c.ids.length === 1;
      return c.ids.map((id, i) => ({ id, given: picked.join(", "), correct: key.join(", "), right: all ? hits === key.length : i < hits }));
    }
    default:
      return [];
  }
}

/** Grades listening or reading: only the groups matter. Pass READING_BANDS for a reading test. */
export function grade(test: { parts: { groups: Group[] }[] }, answers: Answers, bands = BANDS) {
  const results = test.parts
    .flatMap((p) => p.groups)
    .flatMap((g) => gradeGroup(g, answers))
    .sort((a, b) => a.id - b.id);
  const score = results.filter((r) => r.right).length;
  return { score, band: bandFromScore(score, bands), results };
}

// Standard IELTS Listening raw score (0–40) → band: [minimum correct, band], highest first.
const BANDS: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5],
  [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];

// Academic Reading raw score (0–40) → band.
export const READING_BANDS: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5],
  [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];

export const bandFromScore = (score: number, bands = BANDS) => bands.find(([min]) => score >= min)?.[1] ?? 0;

export type Module = "listening" | "reading";

/** localStorage key holding a test's last submitted result: { score, band }. */
export const lastResultKey = (book: number, test: number, module: Module = "listening") => `${module}:cambridge-${book}:test-${test}:last`;

/** Book → test → latest saved result. A book is complete when all four tests have one. */
export type BookProgress = Record<number, Record<number, { score: number; band: number }>>;

/** Build BookProgress from listening TestResult docs sorted newest first ("cambridge-21" / "test-1" ids). */
export function progressFrom(docs: { bookId?: string; testId?: string; score: number; bandScore: number }[]): BookProgress {
  const out: BookProgress = {};
  for (const d of docs) {
    const book = Number(/^cambridge-(\d+)$/.exec(d.bookId ?? "")?.[1]);
    const test = Number(/^test-(\d)$/.exec(d.testId ?? "")?.[1]);
    if (!book || !test) continue; // older practice results use other id formats
    out[book] ??= {};
    out[book][test] ??= { score: d.score, band: d.bandScore };
  }
  return out;
}
