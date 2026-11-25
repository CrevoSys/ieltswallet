import { ArrowDown } from "lucide-react";
import BlankText from "../shared/BlankText";
import type { G } from "./_types";

export default function FlowchartCompletion({ group }: { group: G<"flowchart_completion"> }) {
  return (
    <div className="mx-auto max-w-xl">
      {group.title && <h4 className="mb-3 text-center text-lg font-black text-foreground">{group.title}</h4>}
      <ol className="flex flex-col items-stretch">
        {group.steps.map((s, i) => (
          <li key={i} className="flex flex-col items-center">
            {i > 0 && <ArrowDown aria-hidden className="my-1.5 w-5 h-5 text-muted-foreground" />}
            <div className="w-full rounded-xl border border-border px-4 py-2 text-center text-[15px] text-foreground">
              <BlankText text={s} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
