export type EventKind = "ielts" | "mock" | "partial" | "exam";

export interface CalendarEvent {
  id: string;
  kind: EventKind;
  date: string; // local calendar day, "YYYY-MM-DD"
  time: string;
  title: string;
  detail: string;
  href?: string;
  seatsLeft?: number;
}

export const KIND_META: Record<EventKind, { label: string; dot: string; chip: string }> = {
  ielts: {
    label: "IELTS exam slot",
    dot: "bg-primary",
    chip: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900",
  },
  mock: {
    label: "My mock test",
    dot: "bg-violet-500",
    chip: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-900",
  },
  partial: {
    label: "Partial test",
    dot: "bg-amber-500",
    chip: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
  },
  exam: {
    label: "My exam date",
    dot: "bg-rose-500",
    chip: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900",
  },
};

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDay = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

const PARTIAL_MODULES = ["listening", "reading", "writing", "speaking"] as const;

/**
 * Events for one month (month is 0-based).
 * shortcut: IELTS slots, mock registrations and partial tests are generated dummy data; replace with real
 * test-centre slots and the user's registrations once those APIs exist.
 */
export function getMonthEvents(year: number, month: number, examDate?: string | null): CalendarEvent[] {
  const days = new Date(year, month + 1, 0).getDate();
  const events: CalendarEvent[] = [];

  for (let d = 1; d <= days; d++) {
    const date = isoDay(year, month, d);
    const weekday = new Date(year, month, d).getDay();
    // Official slots: paper-based on Saturdays, computer-delivered on Thursdays.
    if (weekday === 6) {
      events.push({
        id: `ielts-p-${date}`, kind: "ielts", date, time: "9:00 AM",
        title: "IELTS Academic · Paper", detail: "British Council, Dhaka", seatsLeft: (d * 7) % 23,
      });
    }
    if (weekday === 4) {
      events.push({
        id: `ielts-c-${date}`, kind: "ielts", date, time: "2:00 PM",
        title: "IELTS Academic · Computer", detail: "IDP, Gulshan", seatsLeft: (d * 5) % 17 + 2,
      });
    }
  }

  // My registered full mock tests.
  for (const d of [8, 22].filter((d) => d <= days)) {
    events.push({
      id: `mock-${year}-${month}-${d}`, kind: "mock", date: isoDay(year, month, d), time: "10:00 AM",
      title: `Full Mock Test ${d === 8 ? "A" : "B"}`, detail: "Online · all 4 modules, 2h 45m", href: "/mock-tests",
    });
  }

  // Partial (single-module) tests, rotating modules.
  [5, 12, 19, 26].filter((d) => d <= days).forEach((d, i) => {
    const mod = PARTIAL_MODULES[(i + month) % 4];
    const book = 10 + ((month + i) % 12); // Cambridge 10–21
    const test = (i % 4) + 1;
    events.push({
      id: `partial-${year}-${month}-${d}`, kind: "partial", date: isoDay(year, month, d), time: "7:00 PM",
      title: `${mod[0].toUpperCase()}${mod.slice(1)} partial test`, detail: `Cambridge ${book} · Test ${test}`,
      href: mod === "listening" || mod === "reading" ? `/${mod}/${book}/${test}` : mod === "writing" ? "/writing-lab" : "/speaking-practice",
    });
  });

  if (examDate?.startsWith(`${year}-${pad(month + 1)}-`)) {
    events.push({ id: `exam-${examDate}`, kind: "exam", date: examDate, time: "All day", title: "My IELTS exam", detail: "Your exam date" });
  }

  const order: Record<EventKind, number> = { exam: 0, mock: 1, partial: 2, ielts: 3 };
  return events.sort((a, b) => a.date.localeCompare(b.date) || order[a.kind] - order[b.kind]);
}
