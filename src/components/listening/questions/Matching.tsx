import { Fragment } from "react";
import type { MatchingGroup } from "@/types/listening";
import { GroupTitle, LetterSelect, OptionsBox, QNum, type QuestionProps } from "./shared";

export default function Matching({ group, ...p }: QuestionProps<MatchingGroup>) {
  return (
    <div className="space-y-4">
      {!group.flowchart && <GroupTitle title={group.title} />}
      {/* Bare letters ("A"…"G", e.g. "which section contains…") need no list. */}
      {group.options.some((o) => o.length > 1) && <OptionsBox title={group.optionsTitle} options={group.options} />}
      {group.flowchart ? (
        <div className="mx-auto w-full max-w-xl border border-foreground/80 p-4">
          {group.title && <h4 className="mb-4 text-xl font-bold">{group.title}</h4>}
          {group.questions.map((q, i) => {
            // "{{id}}" in a step puts the dropdown mid-sentence; without it the dropdown ends the step
            const [before, after] = q.text.split(`{{${q.id}}}`);
            return (
              <Fragment key={q.id}>
                {i > 0 && (
                  <div aria-hidden className="py-2 text-center text-lg leading-none">
                    ↓
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 border border-foreground/80 px-4 py-4">
                  <span>{before}</span>
                  <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-foreground/30 text-xs font-semibold text-muted-foreground">
                    {q.id}
                  </span>
                  <LetterSelect id={q.id} options={group.options} {...p} />
                  {after && <span>{after}</span>}
                </div>
              </Fragment>
            );
          })}
          {group.flowchartEnd && (
            <>
              <div aria-hidden className="py-2 text-center text-lg leading-none">
                ↓
              </div>
              <div className="border border-foreground/80 px-4 py-4">{group.flowchartEnd}</div>
            </>
          )}
        </div>
      ) : (
        <ol className="space-y-2">
          {group.questions.map((q) => (
            // The dropdown sits right after the statement, as on the answer sheet, not at the far edge.
            <li key={q.id} className="flex items-center gap-3">
              <QNum id={q.id} />
              <span className="min-w-0">{q.text}</span>
              <LetterSelect id={q.id} options={group.options} {...p} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
