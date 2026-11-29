// Transcript → sentences. The part's `cues` (start second per sentence) index into this exact list,
// and scripts/align-transcript.py uses it via `npx tsx`, so change it only together with re-aligning cues.

export interface Sentence {
  /** Index of the transcript line this sentence came from. */
  line: number;
  /** Speaker label ("WOMAN"), or undefined for a heading line. */
  speaker?: string;
  text: string;
}

const SPEAKER = /^([A-Z][A-Z\s]{1,20}):\s*(.+)$/;
// A "." before a digit is a decimal point (£67.50), not a sentence end.
const SENTENCE = /(?:[^.!?]|\.(?=\d))+(?:[.!?]+["'”’)]*|$)/g;

export function splitTranscript(transcript: string): Sentence[] {
  const out: Sentence[] = [];
  transcript.split("\n").forEach((raw, line) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const m = trimmed.match(SPEAKER);
    if (!m) return void out.push({ line, text: trimmed });
    for (const s of m[2].match(SENTENCE) ?? [])
      if (s.trim()) out.push({ line, speaker: m[1], text: s.trim() });
  });
  return out;
}

/** Index of the sentence containing `quote` (case-insensitive), or -1. */
export const findQuote = (sentences: Sentence[], quote: string) =>
  sentences.findIndex((s) =>
    s.text.toLowerCase().includes(quote.toLowerCase()),
  );

/** Index of the sentence playing at `time`: the last cue at or before it, or -1 before the first. */
export function activeCue(cues: number[], time: number) {
  let i = -1;
  while (i + 1 < cues.length && cues[i + 1] <= time) i++;
  return i;
}
