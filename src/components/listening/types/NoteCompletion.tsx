import BlankText from "../shared/BlankText";
import type { G } from "./_types";

// Lines: "# Heading", "- bullet", anything else is a plain line.
export default function NoteCompletion({ group }: { group: G<"note_completion"> }) {
  return (
    <div className="space-y-1">
      {group.title && <h4 className="mb-3 text-center text-lg font-black text-foreground">{group.title}</h4>}
      {group.content.split("\n").map((line, i) => {
        if (line.startsWith("# ")) {
          return (
            <h5 key={i} className="pt-3 text-[15px] font-black text-foreground">
              {line.slice(2)}
            </h5>
          );
        }
        if (line.startsWith("- ")) {
          return (
            <p key={i} className="flex gap-2 pl-2 text-[15px] text-foreground">
              <span aria-hidden className="leading-[2.6]">•</span>
              <BlankText text={line.slice(2)} />
            </p>
          );
        }
        return (
          <p key={i} className="text-[15px] text-foreground">
            <BlankText text={line} />
          </p>
        );
      })}
    </div>
  );
}
