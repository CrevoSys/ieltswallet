export type Module = "listening" | "reading" | "writing" | "speaking";

export interface ModuleStat {
  total: number;
  avgBand: number;
  targetBand: number;
}

export interface PlanDay {
  day: string;
  module: Module;
  title: string;
  detail: string;
  minutes: number;
  href: string;
}

const MODULES: Module[] = ["listening", "reading", "writing", "speaking"];

const TASKS: Record<Module, { href: string; minutes: number; practice: string; baseline: string }> = {
  listening: { href: "/listening", minutes: 40, practice: "Cambridge Listening test + review mistakes", baseline: "Take a baseline Cambridge Listening test" },
  reading: { href: "/reading", minutes: 60, practice: "Cambridge Reading test + review mistakes", baseline: "Take a baseline Cambridge Reading test" },
  writing: { href: "/writing-lab", minutes: 45, practice: "Write a Task 2 essay, get AI band score & rewrite", baseline: "Write your first essay for an AI band score" },
  speaking: { href: "/speaking-practice/agent", minutes: 20, practice: "Full speaking mock with the AI examiner", baseline: "Do a baseline speaking mock with the AI examiner" },
};

// Index into the gap-sorted modules for each of the 7 days: weakest gets 3 days, next 2, others 1.
const WEEK_PATTERN = [0, 1, 0, 2, 1, 0, 3];

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** A 7-day plan starting `start`, weighted toward the modules furthest below target. Untested modules come first. */
export function buildStudyPlan(
  moduleStats: Partial<Record<string, ModuleStat>>,
  targetBand: number,
  start: Date = new Date()
): PlanDay[] {
  const gap = (m: Module) => {
    const s = moduleStats[m];
    return !s || s.total === 0 ? 99 : (s.targetBand || targetBand) - s.avgBand; // 99 not Infinity: Infinity-Infinity is NaN in the sort
  };
  // Stable sort keeps the listening→speaking order on ties.
  const ranked = [...MODULES].sort((a, b) => gap(b) - gap(a));

  return WEEK_PATTERN.map((rank, i) => {
    const mod = ranked[rank];
    const s = moduleStats[mod];
    const task = TASKS[mod];
    const untested = !s || s.total === 0;
    const goal = s?.targetBand || targetBand;
    const date = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    return {
      day: i === 0 ? "Today" : date.toLocaleDateString("en-US", { weekday: "short" }),
      module: mod,
      title: untested ? task.baseline : task.practice,
      detail: untested ? `${cap(mod)}: no score yet` : `${cap(mod)}: ${s!.avgBand.toFixed(1)} → ${goal.toFixed(1)}`,
      minutes: task.minutes,
      href: task.href,
    };
  });
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Onboarding "How long can you study?" choices → plan length in weeks. */
const DURATION_WEEKS: Record<string, number> = { "1 month": 4, "3 months": 13, "6 months": 26, "1 year": 52 };

const BOOKS = [21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10]; // newest first
const TESTS_PER_BOOK = 4;

export type Phase = "Foundation" | "Practice" | "Mock & review";

/** One saved day of the user's plan. `date` is the user's local calendar day, "YYYY-MM-DD". */
export interface StoredPlanDay {
  date: string;
  week: number;
  phase: Phase;
  module: Module | "mock";
  title: string;
  detail: string;
  minutes: number;
  href: string;
}

/** Calendar-day arithmetic on "YYYY-MM-DD" strings (UTC math, so no DST/timezone drift). */
export const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** Every Cambridge test for a module, newest book first, untaken ones first. `done` holds "cambridge-21/listening/test-2" keys (TestResult ids). */
function testQueue(mod: Module, done: Set<string>) {
  const all: { book: number; test: number }[] = [];
  for (const book of BOOKS)
    for (let test = 1; test <= TESTS_PER_BOOK; test++) all.push({ book, test });
  const isDone = (t: { book: number; test: number }) => done.has(`cambridge-${t.book}/${mod}/test-${t.test}`);
  return [...all.filter((t) => !isDone(t)), ...all.filter(isDone)];
}

/**
 * Day-by-day plan, each day pointing at an exact Cambridge test.
 * Runs until the day before `examDate` when that is in the future (max 1 year), else for the chosen duration (4 weeks if none).
 */
export function buildFullPlan(
  moduleStats: Partial<Record<string, ModuleStat>>,
  targetBand: number,
  duration: string | null | undefined,
  startDate: string,
  doneTests: Set<string> = new Set(),
  examDate?: string | null
): StoredPlanDay[] {
  const examDays = examDate && examDate > startDate ? Math.round((Date.parse(examDate) - Date.parse(startDate)) / DAY_MS) : 0;
  const weeks = examDays ? Math.min(Math.ceil(examDays / 7), 52) : (DURATION_WEEKS[duration ?? ""] ?? 4);
  const pattern = buildStudyPlan(moduleStats, targetBand);
  const queues = new Map<Module, { list: { book: number; test: number }[]; i: number }>();
  const nextTest = (mod: Module) => {
    if (!queues.has(mod)) queues.set(mod, { list: testQueue(mod, doneTests), i: 0 });
    const q = queues.get(mod)!;
    return q.list[q.i++ % q.list.length]; // wraps around if the plan needs more tests than exist
  };

  const days: StoredPlanDay[] = [];
  for (let w = 0; w < weeks; w++) {
    const progress = (w + 1) / weeks;
    const phase: Phase = progress <= 0.25 ? "Foundation" : progress <= 0.8 ? "Practice" : "Mock & review";
    pattern.forEach((d, i) => {
      const date = addDays(startDate, w * 7 + i);
      if (examDays && date >= examDate!) return;
      if (phase !== "Foundation" && i === 6) {
        days.push({ date, week: w + 1, phase, module: "mock", title: "Full mock test, exam conditions", detail: "All 4 modules", minutes: 165, href: "/mock-tests" });
        return;
      }
      const { book, test } = nextTest(d.module);
      days.push({
        date,
        week: w + 1,
        phase,
        module: d.module,
        title: `Cambridge ${book} · ${cap(d.module)} Test ${test}`,
        detail: d.detail,
        minutes: d.minutes,
        // Writing and speaking have no per-test pages yet.
        href: d.module === "listening" || d.module === "reading" ? `/${d.module}/${book}/${test}` : TASKS[d.module].href,
      });
    });
  }
  return days;
}
