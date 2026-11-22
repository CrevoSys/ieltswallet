/** One word from the MongoDB `ielts-wallet.vocabulary` collection (`_id` exposed as `id`). */
export interface VocabWord {
  id: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  word: string;
  pronunciation: string;
  bangla: string;
  synonym: string;
  example: string;
}

export const VOCAB_LEVELS: VocabWord["level"][] = ["Beginner", "Intermediate", "Advanced"];

/** 10 words for a local calendar day; consecutive days get the next 10, cycling through the list. */
export function dailyWords(all: VocabWord[], date: Date = new Date(), count = 10): VocabWord[] {
  if (!all.length) return [];
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const start = (day * count) % all.length;
  return Array.from({ length: Math.min(count, all.length) }, (_, i) => all[(start + i) % all.length]);
}

const CSV_COLUMNS: (keyof VocabWord)[] = ["word", "level", "pronunciation", "bangla", "synonym", "example"];

/** CSV that opens cleanly in Excel and Google Sheets. */
export function toCsv(rows: VocabWord[]): string {
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheets treating text as a formula
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [CSV_COLUMNS.join(","), ...rows.map((r) => CSV_COLUMNS.map((c) => cell(r[c])).join(","))].join("\r\n");
}
