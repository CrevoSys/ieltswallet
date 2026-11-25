import OptionSelect from "../shared/OptionSelect";
import OptionsBox from "../shared/OptionsBox";
import type { G } from "./_types";

export default function Matching({ group }: { group: G<"matching"> }) {
  return (
    <div className="space-y-4">
      <OptionsBox options={group.options} title={group.title} />
      <ul className="space-y-1">
        {group.items.map((it) => (
          <li key={it.number} className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 py-1.5 last:border-0">
            <span className="text-[15px] text-foreground">{it.text}</span>
            <OptionSelect n={it.number} options={group.options} />
          </li>
        ))}
      </ul>
    </div>
  );
}
