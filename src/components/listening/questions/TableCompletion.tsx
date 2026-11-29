import type { TableCompletionGroup } from "@/types/listening";
import { GroupTitle, withGaps, type QuestionProps } from "./shared";

export default function TableCompletion({ group, ...p }: QuestionProps<TableCompletionGroup>) {
  return (
    <div>
      <GroupTitle title={group.title} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-[15px]">
          <thead>
            <tr>
              {group.columns.map((c, i) => (
                <th key={i} className="border border-foreground/40 bg-muted px-3 py-2 text-center font-bold">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className="whitespace-pre-line border border-foreground/40 px-3 py-2 align-top leading-9">
                    {withGaps(cell, p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
