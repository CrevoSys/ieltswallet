"use client";

import { useTest } from "../TestProvider";
import { QNum } from "../shared/AnswerInput";
import OptionList from "../shared/OptionList";
import type { G } from "./_types";

export default function McqSingle({ group }: { group: G<"mcq_single"> }) {
  const { responses, setAnswer } = useTest();
  return (
    <div className="space-y-6">
      {group.questions.map((q) => {
        const v = responses[String(q.number)];
        return (
          <div key={q.number} id={`q-${q.number}`} className="space-y-2.5 scroll-mt-40">
            <p className="flex items-start gap-2.5 text-[15px] font-semibold text-foreground">
              <QNum n={q.number} />
              <span className="pt-0.5">{q.text}</span>
            </p>
            <OptionList
              name={`q${q.number}`}
              label={`Question ${q.number}`}
              options={q.options}
              selected={typeof v === "string" && v ? [v] : []}
              onToggle={(k) => setAnswer(q.number, k)}
            />
          </div>
        );
      })}
    </div>
  );
}
