import type { TfngGroup } from "@/types/listening";
import { GroupTitle, QNum, type QuestionProps } from "./shared";

const MEANINGS = {
  tf: [
    ["TRUE", "if the statement agrees with the information"],
    ["FALSE", "if the statement contradicts the information"],
    ["NOT GIVEN", "if there is no information on this"],
  ],
  yn: [
    ["YES", "if the statement agrees with the claims of the writer"],
    ["NO", "if the statement contradicts the claims of the writer"],
    ["NOT GIVEN", "if it is impossible to say what the writer thinks about this"],
  ],
} as const;

// Stored as the full word ("NOT GIVEN"), so the answer key reads like the book's.
export default function Tfng({ group, answers, onChange }: QuestionProps<TfngGroup>) {
  const key = MEANINGS[group.yesNo ? "yn" : "tf"];
  return (
    <div className="space-y-6">
      <GroupTitle title={group.title} />
      <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-1 italic">
        {key.map(([word, meaning]) => (
          <div key={word} className="contents">
            <dt className="font-bold">{word}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      {group.questions.map((q) => (
        <fieldset key={q.id}>
          <legend className="mb-2 flex gap-3 font-medium">
            <QNum id={q.id} />
            <span className="pt-0.5">{q.text}</span>
          </legend>
          <div className="space-y-1 pl-10">
            {key.map(([word]) => (
              <label key={word} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted">
                <input
                  type="radio"
                  name={`q${q.id}`}
                  checked={answers[q.id] === word}
                  onChange={() => onChange(q.id, word)}
                  className="accent-primary"
                />
                {word}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
