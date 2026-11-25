import type { ComponentType } from "react";
import { groupNumbers, type QuestionGroup, type QuestionGroupType } from "@/lib/listening/schema";
import FormCompletion from "./types/FormCompletion";
import NoteCompletion from "./types/NoteCompletion";
import TableCompletion from "./types/TableCompletion";
import SentenceCompletion from "./types/SentenceCompletion";
import SummaryCompletion from "./types/SummaryCompletion";
import FlowchartCompletion from "./types/FlowchartCompletion";
import McqSingle from "./types/McqSingle";
import McqMulti from "./types/McqMulti";
import Matching from "./types/Matching";
import MapLabelling from "./types/MapLabelling";
import ShortAnswer from "./types/ShortAnswer";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each entry takes its own group variant
const registry: Record<QuestionGroupType, ComponentType<{ group: any }>> = {
  form_completion: FormCompletion,
  note_completion: NoteCompletion,
  table_completion: TableCompletion,
  sentence_completion: SentenceCompletion,
  summary_completion: SummaryCompletion,
  flowchart_completion: FlowchartCompletion,
  mcq_single: McqSingle,
  mcq_multi: McqMulti,
  matching: Matching,
  map_labelling: MapLabelling,
  short_answer: ShortAnswer,
};

export default function QuestionGroupRenderer({ group }: { group: QuestionGroup }) {
  const Component = registry[group.type as QuestionGroupType] as (typeof registry)[QuestionGroupType] | undefined;
  if (!Component) {
    return process.env.NODE_ENV === "development" ? (
      <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm font-semibold text-amber-700">
        Unknown question type &quot;{String((group as { type?: unknown }).type)}&quot;
      </p>
    ) : null;
  }
  const nums = groupNumbers(group);
  const range = nums.length > 1 ? `${Math.min(...nums)}–${Math.max(...nums)}` : String(nums[0] ?? "");
  const limit = "wordLimit" in group ? group.wordLimit : undefined;

  return (
    <section aria-label={`Questions ${range}`} className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-base font-black text-foreground">Questions {range}</h3>
        <p className="text-[15px] text-foreground">{group.instruction}</p>
        {limit && (
          <p className="text-[15px] text-foreground">
            Write <strong className="font-black">{limit}</strong> for each answer.
          </p>
        )}
      </div>
      <Component group={group} />
    </section>
  );
}
