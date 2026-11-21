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
  listening: { href: "/practice/cambridge", minutes: 40, practice: "Cambridge Listening test + review mistakes", baseline: "Take a baseline Cambridge Listening test" },
  reading: { href: "/practice/cambridge", minutes: 60, practice: "Cambridge Reading test + review mistakes", baseline: "Take a baseline Cambridge Reading test" },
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
