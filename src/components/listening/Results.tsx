import { Check, RotateCcw, X } from "lucide-react";
import type { QuestionResult } from "@/lib/ielts/listening";
import { cn } from "@/lib/utils";

type Props = {
  score: number;
  band: number;
  results: QuestionResult[];
  onRetry: () => void;
};

export default function Results({ score, band, results, onRetry }: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Score
          </p>
          <p className="mt-1 text-4xl font-black">
            {score}
            <span className="text-xl text-muted-foreground">/{results.length}</span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Estimated band
          </p>
          <p className="mt-1 text-4xl font-black text-primary">
            {band.toFixed(1)}
          </p>
        </div>
      </div>

      <AnswerTable results={results} />

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-bold text-primary-foreground hover:opacity-90"
      >
        <RotateCcw className="h-4 w-4" /> Retry
      </button>
    </div>
  );
}

export function AnswerTable({ results }: { results: QuestionResult[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[480px] text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th className="px-3 py-2">#</th>
            <th className="px-3 py-2">Your answer</th>
            <th className="px-3 py-2">Correct answer</th>
            <th className="px-3 py-2 text-center">Result</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr
              key={r.id}
              className={cn(
                "border-t border-border",
                !r.right && "bg-red-500/5",
              )}
            >
              <td className="px-3 py-2 font-bold">{r.id}</td>
              <td className="px-3 py-2">
                {r.given || <span className="text-muted-foreground">—</span>}
              </td>
              <td className="px-3 py-2">{r.correct}</td>
              <td className="px-3 py-2 text-center">
                {r.right ? (
                  <Check
                    aria-label="Correct"
                    className="mx-auto h-4 w-4 text-green-600"
                  />
                ) : (
                  <X
                    aria-label="Wrong"
                    className="mx-auto h-4 w-4 text-red-600"
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
