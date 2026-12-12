import { Fragment } from "react";
import type { NoteCompletionGroup } from "@/types/listening";
import { GroupTitle, OptionsBox, withGaps, type QuestionProps } from "./shared";

// Lines: "# ", "## ", "### " → heading, "- " → bullet, blank → spacing. Covers notes, forms, sentences and summaries.
// A first line "# X" in a group without a title is the centred title. flowchart: blank-line-separated steps → boxes joined by arrows.
export default function NoteCompletion({ group, ...p }: QuestionProps<NoteCompletionGroup>) {
  const [first, ...rest] = group.content.split("\n");
  const ownTitle = !group.title && first.startsWith("# ");
  const title = ownTitle ? first.slice(2) : group.title;
  const content = ownTitle ? rest.join("\n") : group.content;

  const lines = (text: string) =>
    text.split("\n").map((line, i) => {
      if (!line.trim()) return <div key={i} className="h-2" />;
      const h = line.match(/^#+ /)?.[0].length;
      if (h) return <h5 key={i} className="pt-2 font-bold">{withGaps(line.slice(h), p, group.options)}</h5>;
      if (line.trimStart().startsWith("- "))
        return (
          // each 2-space indent ("  - ", "    - ") → one more bullet level
          <p key={i} className="-indent-4" style={{ paddingLeft: `${1.25 + (line.search(/\S/) / 2) * 1.25}rem` }}>
            <span className="mr-2">•</span>
            {withGaps(line.trimStart().slice(2), p, group.options)}
          </p>
        );
      return <p key={i}>{withGaps(line, p, group.options)}</p>;
    });

  return (
    <>
    {group.image && (
      // eslint-disable-next-line @next/next/no-img-element -- arbitrary image paths/hosts from JSON
      <img src={group.image} alt={group.title ?? "Diagram"} className="mx-auto mb-4 w-full max-w-2xl rounded-md border border-foreground/20 bg-white" />
    )}
    {/* Bare letters (routes marked on a map) need no box, as in Matching. */}
    {group.options?.some((o) => o.length > 1) && <div className="mb-4"><OptionsBox options={group.options} /></div>}
    <div className="rounded-md border border-foreground/20 p-4 sm:p-6">
      <GroupTitle title={title} />
      {group.flowchart ? (
        content
          .trim()
          .split(/\n\s*\n/)
          .map((step, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <div aria-hidden className="py-2 text-center text-lg leading-none">
                  ↓
                </div>
              )}
              <div className="border border-foreground/80 px-4 py-2 leading-9">{lines(step)}</div>
            </Fragment>
          ))
      ) : (
        <div className="space-y-2 leading-9">{lines(content)}</div>
      )}
    </div>
    </>
  );
}
