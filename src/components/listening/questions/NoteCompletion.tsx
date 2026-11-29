import type { NoteCompletionGroup } from "@/types/listening";
import { GroupTitle, withGaps, type QuestionProps } from "./shared";

// Lines: "# " → heading, "- " → bullet, blank → spacing. Covers notes, forms, sentences and summaries.
export default function NoteCompletion({ group, ...p }: QuestionProps<NoteCompletionGroup>) {
  return (
    <div className="rounded-md border border-foreground/20 p-4 sm:p-6">
      <GroupTitle title={group.title} />
      <div className="space-y-2 leading-9">
        {group.content.split("\n").map((line, i) => {
          if (!line.trim()) return <div key={i} className="h-2" />;
          if (line.startsWith("# ")) return <h5 key={i} className="pt-2 font-bold">{withGaps(line.slice(2), p)}</h5>;
          if (line.trimStart().startsWith("- "))
            return (
              // "  - " (indented) → sub-bullet
              <p key={i} className={line.startsWith(" ") ? "pl-10 -indent-4" : "pl-5 -indent-4"}>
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
