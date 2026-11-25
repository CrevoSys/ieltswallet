import type { McqGroup } from "@/types/listening";
import { GroupTitle, QNum, letterOf, type QuestionProps } from "./shared";

export default function Mcq({ group, answers, onChange }: QuestionProps<McqGroup>) {
  return (
    <div className="space-y-6">
      <GroupTitle title={group.title} />
      {group.questions.map((q) => (
        <fieldset key={q.id}>
          <legend className="mb-2 flex gap-3 font-medium">
            <QNum id={q.id} />
            <span className="pt-0.5">{q.text}</span>
          </legend>
          <div className="space-y-1 pl-10">
            {q.options.map((o) => (
              <label key={o} className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 hover:bg-muted">
                <input
                  type="radio"
                  name={`q${q.id}`}
                  checked={answers[q.id] === letterOf(o)}
                  onChange={() => onChange(q.id, letterOf(o))}
                  className="mt-1 accent-primary"
                />
                <span>
                  <b>{letterOf(o)}</b>
                  {o.slice(1)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
