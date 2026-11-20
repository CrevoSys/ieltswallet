/** fetch + JSON that throws on non-2xx (like axios did), with the response body on the error. */
export async function fetchJson(url: string, init: RequestInit & { json?: unknown } = {}) {
  const { json, headers, ...rest } = init;
  const res = await fetch(url, {
    ...rest,
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    body: json === undefined ? rest.body : JSON.stringify(json),
    cache: "no-store",
  });
  const text = await res.text();
  let data: unknown = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // keep raw text
  }
  if (!res.ok) {
    throw Object.assign(new Error(`HTTP ${res.status} from ${new URL(url).host}`), { status: res.status, data });
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data as any;
}

/** What to log for a failed call: the gateway's response body if we have it. */
export const errorDetail = (e: unknown) =>
  (e as { data?: unknown })?.data ?? (e instanceof Error ? e.message : e);
