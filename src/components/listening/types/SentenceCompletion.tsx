import BlankText from "../shared/BlankText";
import type { G } from "./_types";

export default function SentenceCompletion({ group }: { group: G<"sentence_completion"> }) {
  return (
    <ul className="space-y-1">
      {group.sentences.map((s, i) => (
        <li key={i} className="text-[15px] text-foreground">
          <BlankText text={s} />
        </li>
      ))}
    </ul>
  );
}
