import BlankText from "../shared/BlankText";
import type { G } from "./_types";

export default function TableCompletion({ group }: { group: G<"table_completion"> }) {
  return (
    <div>
      {group.title && <h4 className="mb-3 text-center text-lg font-black text-foreground">{group.title}</h4>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-[15px]">
          <thead>
            <tr>
              {group.headers.map((h, i) => (
                <th key={i} scope="col" className="border border-border bg-muted/50 px-3 py-2.5 text-left font-black text-foreground">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className="border border-border px-3 py-2 align-top text-foreground">
                    <BlankText text={cell} />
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
