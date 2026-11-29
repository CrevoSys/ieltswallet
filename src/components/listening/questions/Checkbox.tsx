import type { CheckboxGroup } from "@/types/listening";
import { GroupTitle, QNum, letterOf, type QuestionProps } from "./shared";

// Stored as a letter array under the group's first id.
export default function Checkbox({ group, answers, onChange }: QuestionProps<CheckboxGroup>) {
  const raw = answers[group.ids[0]];
  const picked = Array.isArray(raw) ? raw : [];
  const toggle = (l: string) =>
    onChange(group.ids[0], picked.includes(l) ? picked.filter((x) => x !== l) : [...picked, l].slice(0, group.max));

  return (
    <fieldset>
      <GroupTitle title={group.title} />
      <legend className="mb-2 flex flex-wrap items-center gap-2 font-medium">
        {group.ids.map((id) => <QNum key={id} id={id} />)}
        {group.text && <span>{group.text}</span>}
      </legend>
      <p className="mb-2 pl-1 text-sm text-muted-foreground">{picked.length}/{group.max} selected</p>
      <div className="space-y-1">
        {group.options.map((o) => {
          const l = letterOf(o);
          const on = picked.includes(l);
          return (
            <label key={o} className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 hover:bg-muted has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
              <input type="checkbox" checked={on} disabled={!on && picked.length >= group.max} onChange={() => toggle(l)} className="mt-1 accent-primary" />
              <span>
                <b>{l}</b>
                {o.slice(1)}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
