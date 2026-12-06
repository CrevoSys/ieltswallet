import type { NoteCompletionGroup } from "@/types/listening";
import { GroupTitle, withGaps, type QuestionProps } from "./shared";

// Lines: "# ", "## ", "### " → heading, "- " → bullet, blank → spacing. Covers notes, forms, sentences and summaries.
export default function NoteCompletion({ group, ...p }: QuestionProps<NoteCompletionGroup>) {
  return (
    <div className="rounded-md border border-foreground/20 p-4 sm:p-6">
      <GroupTitle title={group.title} />
      <div className="space-y-2 leading-9">
        {group.content.split("\n").map((line, i) => {
          if (!line.trim()) return <div key={i} className="h-2" />;
          const h = line.match(/^#+ /)?.[0].length;
          if (h) return <h5 key={i} className="pt-2 font-bold">{withGaps(line.slice(h), p)}</h5>;
          if (line.trimStart().startsWith("- "))
            return (
              // each 2-space indent ("  - ", "    - ") → one more bullet level
              <p key={i} className="-indent-4" style={{ paddingLeft: `${1.25 + (line.search(/\S/) / 2) * 1.25}rem` }}>
                <span className="mr-2">•</span>
                {withGaps(line.trimStart().slice(2), p)}
              </p>
            );
          return <p key={i}>{withGaps(line, p)}</p>;
        })}
      </div>
    </div>
  );
}
