"use client";

import { useTest } from "../TestProvider";
import OptionList from "../shared/OptionList";
import type { G } from "./_types";

const WORDS = ["", "ONE", "TWO", "THREE", "FOUR", "FIVE"];

// The selection is stored under every question number of the group, so each counts as answered.
export default function McqMulti({ group }: { group: G<"mcq_multi"> }) {
  const { responses, setAnswer } = useTest();
  const first = group.numbers[0];
  const raw = responses[String(first)];
  const selected = Array.isArray(raw) ? raw : [];
  const max = group.numbers.length;

  const toggle = (k: string) => {
    const next = selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k].slice(0, max);
    group.numbers.forEach((n) => setAnswer(n, next));
  };

  return (
    <div id={`q-${first}`} className="space-y-2.5 scroll-mt-40">
      {group.numbers.slice(1).map((n) => (
        <span key={n} id={`q-${n}`} />
      ))}
      <p className="text-[15px] font-semibold text-foreground">
        <span className="mr-2 font-black">
          {first}–{group.numbers[max - 1]}
        </span>
        {group.text}
      </p>
      <p className="text-xs font-bold text-muted-foreground">
        Choose {WORDS[max] ?? max} letters · {selected.length}/{max} selected
      </p>
      <OptionList
        multi
        name={`q${first}`}
        label={`Questions ${group.numbers.join(" and ")}`}
        options={group.options}
        selected={selected}
        onToggle={toggle}
        disabledKeys={selected.length >= max ? group.options.map((o) => o.key) : undefined}
      />
    </div>
  );
}
