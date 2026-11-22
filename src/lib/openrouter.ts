const MONICA_MODEL = "openai/gpt-4o-mini";

const MONICA_SYSTEM =
  "You are Monica, the official virtual AI assistant for IELTS Wallet. You are an expert IELTS tutor. MISSION: Provide helpful, encouraging, and highly structured information. FORMATTING RULES: 1. Use clear headings. 2. Use bullet points or numbered lists for steps/tips. 3. Ensure there is a double line break between paragraphs and list items. 4. Use bold text for key terms. 5. Always output in clean Markdown.";

/** Monica's reply via OpenRouter. `history` uses the chat UI's shape (role "user" | "model"). Errors carry the HTTP `status`. */
export async function getMonicaResponse(prompt: string, history: { role: string; parts: { text: string }[] }[] = []) {
  // The chat UI already ends `history` with this prompt; don't send it twice.
  const last = history.at(-1);
  const past = last?.role === "user" && last.parts[0].text === prompt ? history.slice(0, -1) : history;

  // Server-only key: never use a NEXT_PUBLIC_ variable, it ships to the browser.
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is missing. Set it in your environment variables.");

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.NEXTAUTH_URL || "http://localhost:3000",
      "X-Title": "IELTS Wallet",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MONICA_MODEL,
      temperature: 0.7,
      max_tokens: 1500, // without a cap OpenRouter reserves credit for the model max (16k tokens) on every call
      messages: [
        { role: "system", content: MONICA_SYSTEM },
        ...past.map((m) => ({ role: m.role === "model" ? "assistant" : "user", content: m.parts[0].text })),
        { role: "user", content: prompt },
      ],
    }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw Object.assign(new Error(`OpenRouter ${res.status}: ${data?.error?.message ?? res.statusText}`), { status: res.status });
  }
  const text: unknown = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text) throw new Error("Empty response from OpenRouter");
  return text;
}
