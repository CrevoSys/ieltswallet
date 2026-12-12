import { Fragment, type ReactNode } from "react";
import { passageParagraphs, type ReadingPart } from "@/types/reading";

type Hit = { start: number; end: number; ids: number[] };

/** Where each answer quote sits in one paragraph; overlapping quotes share one mark. */
function hitsIn(text: string, quotes: [number, string][]): Hit[] {
  const lower = text.toLowerCase();
  const hits = quotes
    .map(([id, q]) => ({ id, start: lower.indexOf(q.toLowerCase()), len: q.length }))
    .filter((h) => h.start >= 0)
    .sort((a, b) => a.start - b.start);
  const out: Hit[] = [];
  for (const h of hits) {
    const last = out[out.length - 1];
    if (last && h.start < last.end) {
      last.end = Math.max(last.end, h.start + h.len);
      last.ids.push(h.id);
    } else out.push({ start: h.start, end: h.start + h.len, ids: [h.id] });
  }
  return out;
}

/**
 * The passage, with every answer location always in the DOM and shown only through CSS (group-data-[answers]).
 * Toggling "Show answers" must not re-render the text: the Highlighter has split those text nodes.
 */
export default function Passage({ part, keyText }: { part: ReadingPart; keyText: Record<number, string> }) {
  const paragraphs = passageParagraphs(part.passage);
  // Each quote is matched in the first paragraph that holds it.
  const left = new Map(Object.entries(part.answerQuotes ?? {}).map(([k, q]) => [Number(k), q]));

  const marked = (text: string): ReactNode[] => {
    const hits = hitsIn(text, [...left]);
    hits.forEach((h) => h.ids.forEach((id) => left.delete(id)));
    const out: ReactNode[] = [];
    let at = 0;
    for (const h of hits) {
      out.push(text.slice(at, h.start));
      out.push(
        <Fragment key={h.start}>
          {h.ids.map((id) => (
            <span
              key={id}
              data-no-highlight
              className="mr-1 hidden rounded bg-green-600 px-1.5 py-0.5 align-middle text-[11px] font-bold leading-none text-white group-data-[answers]/passage:inline-block"
            >
              {id} · {keyText[id]}
            </span>
          ))}
          <span className="rounded-sm transition-colors group-data-[answers]/passage:bg-green-500/20 group-data-[answers]/passage:ring-1 group-data-[answers]/passage:ring-green-600/40">
            {text.slice(h.start, h.end)}
          </span>
        </Fragment>,
      );
      at = h.end;
    }
    out.push(text.slice(at));
    return out;
  };

  let label: string | null = null;
  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      {part.title && <h3 className="text-center text-xl font-black">{part.title}</h3>}
      {part.subtitle && <p className="whitespace-pre-line text-center font-semibold italic text-muted-foreground">{marked(part.subtitle)}</p>}
      {part.image && (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary image paths from JSON
        <img src={part.image} alt={part.title || "Passage illustration"} className="mx-auto max-h-80 rounded-md border border-foreground/20" />
      )}
      {paragraphs.map((p, i) => {
        if (/^[A-Z]$/.test(p)) {
          label = p;
          return null;
        }
        const own = label;
        label = null;
        if (/^glossary$/i.test(p)) return <h4 key={i} className="pt-4 text-sm font-bold">{p}</h4>;
        if (p.startsWith("* "))
          return (
            <ul key={i} className="space-y-1 text-sm text-muted-foreground">
              {p.split("\n").map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          );
        return (
          <p key={i} className={own ? "relative pl-7" : undefined}>
            {own && <b className="absolute left-0 top-0">{own}</b>}
            {marked(p)}
          </p>
        );
      })}
    </div>
  );
}
