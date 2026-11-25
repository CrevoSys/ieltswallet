import Link from "next/link";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ResultViewProps {
  testId: string;
  title: string;
  mode: string;
  score: number;
  band: number;
  minutes: number;
  perQuestion: { number: number; correct: boolean; given: string; accepted: string[] }[];
}

export default function ResultView({ testId, title, mode, score, band, minutes, perQuestion }: ResultViewProps) {
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-black uppercase tracking-widest text-primary">{title} · {mode} mode</p>
        <h1 className="mt-1 mb-8 text-3xl font-black tracking-tight text-foreground">Your result</h1>

        <div className="mb-10 grid grid-cols-3 gap-3">
          {[
            ["Band", band.toFixed(1)],
            ["Correct", `${score}/40`],
            ["Time", `${minutes} min`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-3xl border border-border bg-card p-5 text-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{k}</p>
              <p className="mt-1 text-3xl font-black text-foreground tabular-nums">{v}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-3xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th scope="col" className="w-14 px-4 py-3 font-black">#</th>
                <th scope="col" className="px-4 py-3 font-black">Your answer</th>
                <th scope="col" className="px-4 py-3 font-black">Correct answer</th>
                <th scope="col" className="w-12 px-4 py-3"><span className="sr-only">Result</span></th>
              </tr>
            </thead>
            <tbody>
              {perQuestion.map((q) => (
                <tr key={q.number} className="border-t border-border">
                  <td className="px-4 py-2.5 font-black tabular-nums">{q.number}</td>
                  <td className={cn("px-4 py-2.5 font-semibold", q.correct ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>
                    {q.given || <span className="text-muted-foreground italic">(blank)</span>}
                  </td>
                  <td className="px-4 py-2.5 text-foreground">{q.accepted.join(" / ")}</td>
                  <td className="px-4 py-2.5">
                    {q.correct ? (
                      <Check className="w-4 h-4 text-emerald-600" aria-label="Correct" />
                    ) : (
                      <X className="w-4 h-4 text-red-500" aria-label="Incorrect" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/listening/${testId}`} className="h-11 inline-flex items-center rounded-xl bg-primary px-5 text-sm font-black text-white hover:opacity-90">
            Try again
          </Link>
          <Link href="/listening" className="h-11 inline-flex items-center rounded-xl border border-border px-5 text-sm font-black text-foreground hover:bg-muted">
            All listening tests
          </Link>
        </div>
      </div>
    </main>
  );
}
