import type { MapGroup } from "@/types/listening";
import { GroupTitle, LetterSelect, QNum, type QuestionProps } from "./shared";

export default function MapQuestion({ group, ...p }: QuestionProps<MapGroup>) {
  return (
    <div className="space-y-4">
      <GroupTitle title={group.title} />
      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary image paths/hosts from JSON */}
      <img src={group.image} alt={group.title ?? "Map"} className="mx-auto w-full max-w-2xl rounded-md border border-foreground/20 bg-white" />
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
