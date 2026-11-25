const BASE = process.env.NEXT_PUBLIC_AUDIO_BASE_URL ?? "";

export const audioKey = (book: number, test: number, part: number) =>
  `audio/cambridge-${book}/test-${test}/part-${part}.mp3`;

/** Public-bucket URL. Empty base → use resolveAudioUrl, which asks /api/audio for a signed URL. */
export const getAudioUrl = (book: number, test: number, part: number) =>
  `${BASE.replace(/\/$/, "")}/${audioKey(book, test, part)}`;

/** The URL to play: the part's own override, the public URL, or a 1-hour signed URL (private bucket). */
export async function resolveAudioUrl(book: number, test: number, part: number, override?: string): Promise<string> {
  if (override) return override;
  if (BASE) return getAudioUrl(book, test, part);
  const res = await fetch(`/api/audio?book=${book}&test=${test}&part=${part}`);
  if (!res.ok) throw new Error(`audio url ${res.status}`);
  return ((await res.json()) as { url: string }).url;
}
