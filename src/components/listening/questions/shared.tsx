import type { ReactNode } from "react";
import type { Answers } from "@/types/listening";

export type SetAnswer = (id: number | string, value: string | string[]) => void;
export type QuestionProps<G> = { group: G; answers: Answers; onChange: SetAnswer };

/** The option's label: its first word, "A" in "A Library" or "iv" in "iv Two clear goals" (matching headings). */
export const letterOf = (option: string) => option.split(/\s/)[0];

/** Bold question number, like the book's margin numbers. */
export const QNum = ({ id }: { id: number }) => (
  <span data-q={id} className="inline-flex min-w-7 h-7 shrink-0 scroll-mt-24 items-center justify-center rounded border border-foreground/60 px-1 text-sm font-bold">
    {id}
  </span>
);

export function Gap({ id, answers, onChange }: { id: number } & Omit<QuestionProps<unknown>, "group">) {
  const v = answers[id];
  return (
    <span data-q={id} className="mx-1 inline-flex scroll-mt-24 items-center gap-1.5 whitespace-nowrap indent-0 align-middle">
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

/** Text with {{n}} placeholders → text + inline inputs, or letter dropdowns when `options` is given. */
export function withGaps(text: string, p: Omit<QuestionProps<unknown>, "group">, options?: string[]): ReactNode[] {
  return text.split(/(\{\{\d+\}\})/).map((chunk, i) => {
    const m = chunk.match(/^\{\{(\d+)\}\}$/);
    if (!m) return chunk;
    const id = Number(m[1]);
    if (!options) return <Gap key={i} id={id} {...p} />;
    return (
      <span key={i} data-q={id} className="mx-1 inline-flex scroll-mt-24 items-center gap-1.5 align-middle">
        <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-foreground/30 text-xs font-semibold text-muted-foreground">
          {id}
        </span>
        <LetterSelect id={id} options={options} {...p} />
      </span>
    );
  });
}

/** Boxed list of lettered options ("A national governments"), roman numerals right-aligned like the book. */
export const OptionsBox = ({ title, options }: { title?: string; options: string[] }) => (
  <div className="mx-auto w-fit max-w-md rounded-md border-2 border-foreground/60 px-5 py-4">
    {title && <p className="mb-2 text-center text-lg font-bold">{title}</p>}
    <ul className="space-y-1">
      {options.map((o) => (
        <li key={o}>
          <b className="mr-3 inline-block min-w-6 text-right">{letterOf(o)}</b>
          {o.slice(letterOf(o).length).trim()}
        </li>
      ))}
    </ul>
  </div>
);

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
