import type { MatchingGroup } from "@/types/listening";
import { GroupTitle, LetterSelect, QNum, letterOf, type QuestionProps } from "./shared";

export default function Matching({ group, ...p }: QuestionProps<MatchingGroup>) {
  return (
    <div className="space-y-4">
      <GroupTitle title={group.title} />
      <div className="mx-auto w-full max-w-md rounded-md border-2 border-foreground/60 p-4">
        {group.optionsTitle && <p className="mb-2 font-bold">{group.optionsTitle}</p>}
        <ul className="space-y-1">
          {group.options.map((o) => (
            <li key={o}>
              <b className="mr-3">{letterOf(o)}</b>
              {o.slice(1).trim()}
            </li>
          ))}
        </ul>
      </div>
      <ol className="space-y-2">
        {group.questions.map((q) => (
          <li key={q.id} className="flex items-center gap-3">
            <QNum id={q.id} />
            <span className="flex-1">{q.text}</span>
            <LetterSelect id={q.id} options={group.options} {...p} />
          </li>
        ))}
      </ol>
    </div>
  );
}
