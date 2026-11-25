import BlankText from "../shared/BlankText";
import type { G } from "./_types";

export default function FormCompletion({ group }: { group: G<"form_completion"> }) {
  return (
    <div className="rounded-xl border border-border p-5 md:p-6 space-y-1">
      {group.title && <h4 className="mb-3 text-center text-lg font-black text-foreground">{group.title}</h4>}
      {group.content.split("\n").map((line, i) => (
        <p key={i} className="text-[15px] text-foreground">
          <BlankText text={line} />
        </p>
      ))}
    </div>
  );
}
