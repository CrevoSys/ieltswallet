import type { ComponentType, ReactNode } from "react";
import { isKnown, type Answers, type Group, type KnownGroup } from "@/types/listening";
import NoteCompletion from "./questions/NoteCompletion";
import TableCompletion from "./questions/TableCompletion";
import Mcq from "./questions/Mcq";
import Checkbox from "./questions/Checkbox";
import Matching from "./questions/Matching";
import MapQuestion from "./questions/Map";
import Tfng from "./questions/Tfng";
import type { SetAnswer } from "./questions/shared";

// Add a question type: write the component, add it here and to BY_TYPE in types/listening.ts.
const COMPONENTS: { [T in KnownGroup["type"]]: ComponentType<{ group: Extract<KnownGroup, { type: T }>; answers: Answers; onChange: SetAnswer }> } = {
  "note-completion": NoteCompletion,
  "table-completion": TableCompletion,
  mcq: Mcq,
  checkbox: Checkbox,
  matching: Matching,
  map: MapQuestion,
  tfng: Tfng,
};

/** "Questions 1–6. Complete…" → bold "Questions 1–6", italic rest with CAPITALISED word limits in bold. */
function Instruction({ text }: { text: string }) {
  const m = text.match(/^(Questions?\s+[\d\s–-]+(?:and\s+\d+)?)\.?\s*([\s\S]*)$/);
  const [head, rest] = m ? [m[1].trim(), m[2]] : ["", text];
  const emph = (s: string): ReactNode[] =>
    // caps phrases ("NOT GIVEN"), option ranges ("A–G", "i–ix") and "NB", bold like the book
    s.split(/(\b[A-Z][A-Z/]*(?:\s+[A-Z][A-Z/]*)+\b|\b[A-Z]{3,}\b|\b(?:[A-Z]|[ivx]+)[–-](?:[A-Z]|[ivx]+)\b|\bNB\b)/).map((c, i) => (i % 2 ? <b key={i}>{c}</b> : c));
  return (
    <div className="mb-4 space-y-1">
      {head && <p className="font-bold">{head}</p>}
      {rest.split("\n").map((line, i) => (
        <p key={i} className="italic">{emph(line)}</p>
      ))}
    </div>
  );
}

export default function QuestionRenderer({ group, answers, onChange }: { group: Group; answers: Answers; onChange: SetAnswer }) {
  if (!isKnown(group)) {
    return (
      <div role="alert" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-4 text-sm font-semibold text-amber-700 dark:text-amber-400">
        Unknown question type &quot;{group.type}&quot;. Check the &quot;type&quot; field in this test&apos;s JSON.
      </div>
    );
  }
  const Component = COMPONENTS[group.type] as ComponentType<{ group: KnownGroup; answers: Answers; onChange: SetAnswer }>;
  return (
    <section>
      <Instruction text={group.instruction} />
      <Component group={group} answers={answers} onChange={onChange} />
    </section>
  );
}
