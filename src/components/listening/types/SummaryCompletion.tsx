import BlankText from "../shared/BlankText";
import OptionsBox from "../shared/OptionsBox";
import type { G } from "./_types";

export default function SummaryCompletion({ group }: { group: G<"summary_completion"> }) {
  return (
    <div className="space-y-4">
      {group.wordBox && <OptionsBox options={group.wordBox} />}
      <div className="rounded-xl border border-border p-5">
        {group.title && <h4 className="mb-2 text-center text-lg font-black text-foreground">{group.title}</h4>}
        <p className="text-[15px] text-foreground">
          <BlankText text={group.paragraph} options={group.wordBox} />
        </p>
      </div>
    </div>
  );
}
