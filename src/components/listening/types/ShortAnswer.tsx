import AnswerInput from "../shared/AnswerInput";
import type { G } from "./_types";

export default function ShortAnswer({ group }: { group: G<"short_answer"> }) {
  return (
    <ul className="space-y-2">
      {group.questions.map((q) => (
        <li key={q.number} className="flex flex-wrap items-center gap-x-2 text-[15px] text-foreground">
          <span>{q.text}</span>
          <AnswerInput n={q.number} />
        </li>
      ))}
    </ul>
  );
}
