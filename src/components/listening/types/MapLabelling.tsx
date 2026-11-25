import OptionSelect from "../shared/OptionSelect";
import type { G } from "./_types";

export default function MapLabelling({ group }: { group: G<"map_labelling"> }) {
  return (
    <div className="space-y-4">
      {group.title && <h4 className="text-center text-lg font-black text-foreground">{group.title}</h4>}
      {/* eslint-disable-next-line @next/next/no-img-element -- content images come from arbitrary hosts */}
      <img src={group.imageUrl} alt={group.title ?? "Map for this question group"} className="mx-auto max-h-[420px] w-auto rounded-xl border border-border" />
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
