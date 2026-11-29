import type { ReactNode } from "react";
import type { Answers } from "@/types/listening";

export type SetAnswer = (id: number | string, value: string | string[]) => void;
export type QuestionProps<G> = { group: G; answers: Answers; onChange: SetAnswer };

export const letterOf = (option: string) => option[0];

/** Bold question number, like the book's margin numbers. */
export const QNum = ({ id }: { id: number }) => (
  <span className="inline-flex min-w-7 h-7 shrink-0 items-center justify-center rounded border border-foreground/60 px-1 text-sm font-bold">
    {id}
  </span>
);

export function Gap({ id, answers, onChange }: { id: number } & Omit<QuestionProps<unknown>, "group">) {
  const v = answers[id];
  return (
    <span className="mx-1 inline-flex items-center gap-1.5 whitespace-nowrap indent-0 align-middle">
      <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-foreground/30 text-xs font-semibold text-muted-foreground">
        {id}
      </span>
      <input
        aria-label={`Question ${id}`}
        value={typeof v === "string" ? v : ""}
        onChange={(e) => onChange(id, e.target.value)}
        autoComplete="off"
        spellCheck={false}
        className="h-9 w-28 rounded-md border border-border bg-background px-2 font-semibold text-primary shadow-sm sm:w-36 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
    </span>
  );
}

/** Text with {{n}} placeholders → text + inline inputs. */
export function withGaps(text: string, p: Omit<QuestionProps<unknown>, "group">): ReactNode[] {
  return text.split(/(\{\{\d+\}\})/).map((chunk, i) => {
    const m = chunk.match(/^\{\{(\d+)\}\}$/);
    return m ? <Gap key={i} id={Number(m[1])} {...p} /> : chunk;
  });
}

export function LetterSelect({ id, options, answers, onChange }: { id: number; options: string[] } & Omit<QuestionProps<unknown>, "group">) {
  const v = answers[id];
  return (
    <select
      aria-label={`Question ${id}`}
      value={typeof v === "string" ? v : ""}
      onChange={(e) => onChange(id, e.target.value)}
      className="h-9 w-16 shrink-0 rounded-md border border-border bg-background px-2 font-bold focus:outline-none focus:ring-2 focus:ring-primary/40"
    >
      <option value="">–</option>
      {options.map((o) => (
        <option key={o} value={letterOf(o)}>
          {letterOf(o)}
        </option>
      ))}
    </select>
  );
}

export const GroupTitle = ({ title }: { title?: string }) =>
  title ? <h4 className="mb-3 text-center text-lg font-bold">{title}</h4> : null;
