// One-off: generates the 1200-word IELTS vocabulary list with Gemini.
// Run: node --env-file=.env.local scripts/generate-vocab.mjs
// Output: public/data/ielts-vocab.json (committed; the app only reads it).
import { GoogleGenerativeAI } from "@google/generative-ai";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const TOPICS = [
  "Education", "Environment", "Technology", "Health", "Work & Careers", "Economy & Finance",
  "Government & Politics", "Crime & Law", "Media & Advertising", "Culture & Arts", "Travel & Tourism",
  "Cities & Housing", "Family & Society", "Science & Research", "Globalisation", "Transport",
  "Food & Agriculture", "Sport & Leisure", "Energy & Resources", "Language & Communication",
  "Task 1 Trends & Data", "Argument & Linking", "Personality & Emotions", "Population & Ageing",
];
const PER_TOPIC = 50;
const POS = new Set(["noun", "verb", "adjective", "adverb", "phrase"]);
const BANDS = new Set(["6", "7", "8", "9"]);

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error("GEMINI_API_KEY missing (run with --env-file=.env.local)");
const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
  model: process.env.VOCAB_MODEL || "gemini-3.8-flash",
  generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
});

const prompt = (topic, n, avoid) => `You are an IELTS examiner building a vocabulary list.
Give ${n} distinct, genuinely useful IELTS Academic words or short fixed phrases for the topic "${topic}", suitable for Writing and Speaking at bands 6 to 9.
${avoid.length ? `Do NOT include any of these: ${avoid.join(", ")}.` : ""}
Return a JSON array. Each item:
{"word": string (lowercase unless a proper noun),
 "pos": one of "noun","verb","adjective","adverb","phrase",
 "meaning": plain-English definition, max 15 words,
 "example": one natural IELTS-style sentence using the word, max 25 words,
 "usage": how to use it: common collocations or grammar pattern and register, max 25 words,
 "band": one of "6","7","8","9" (the band level this word signals)}
Only the JSON array, nothing else.`;

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const valid = (v) =>
  v && clean(v.word) && POS.has(v.pos) && BANDS.has(String(v.band)) && clean(v.meaning) && clean(v.example) && clean(v.usage);

// Finished topics are cached so a rerun resumes instead of starting over (free tier is 5 requests/min).
const CACHE = "node_modules/.cache/ielts-vocab-progress.json";
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const saveCache = () => { mkdirSync("node_modules/.cache", { recursive: true }); writeFileSync(CACHE, JSON.stringify(cache)); };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIN_GAP_MS = 13_000; // stays under 5 requests/minute
let lastCall = 0;
async function generate(text) {
  for (let attempt = 1; ; attempt++) {
    await sleep(Math.max(0, lastCall + MIN_GAP_MS - Date.now()));
    lastCall = Date.now();
    try {
      return (await model.generateContent(text)).response.text();
    } catch (e) {
      if (/\[(400|401|403|404)/.test(e.message)) throw e; // config problem (bad model/key): retrying won't help
      if (attempt >= 8) throw e;
      const hinted = Number(e.message.match(/retry in ([\d.]+)s/)?.[1]);
      const wait = hinted ? hinted * 1000 + 1000 : 20_000 * attempt;
      console.warn(`  ${e.message.match(/\[\d{3}[^\]]*\]/)?.[0] ?? "error"}; waiting ${Math.round(wait / 1000)}s`);
      await sleep(wait);
    }
  }
}

const seen = new Set(Object.values(cache).flat().map((v) => v.word.toLowerCase()));
const out = [];

async function topicWords(topic) {
  if (cache[topic]?.length === PER_TOPIC) {
    console.log(`${topic}: ${PER_TOPIC} (cached)`);
    return cache[topic];
  }
  const got = [];
  for (let attempt = 0; attempt < 4 && got.length < PER_TOPIC; attempt++) {
    const need = PER_TOPIC - got.length;
    try {
      const items = JSON.parse(await generate(prompt(topic, need + 10, [...got.map((g) => g.word)])));
      for (const v of Array.isArray(items) ? items : []) {
        if (got.length >= PER_TOPIC || !valid(v)) continue;
        const key = clean(v.word).toLowerCase();
        if (seen.has(key)) continue; // unique across the whole list
        seen.add(key);
        got.push({
          word: clean(v.word), pos: v.pos, meaning: clean(v.meaning), example: clean(v.example),
          usage: clean(v.usage), band: String(v.band), topic,
        });
      }
    } catch (e) {
      if (/\[(400|401|403|404)/.test(e.message)) throw e;
      console.warn(`  ${topic} attempt ${attempt + 1} failed: ${e.message.slice(0, 160)}`);
    }
  }
  console.log(`${topic}: ${got.length}`);
  if (got.length === PER_TOPIC) { cache[topic] = got; saveCache(); }
  return got;
}

// Topics run one at a time so the cross-topic duplicate check is deterministic.
for (const topic of TOPICS) out.push(...(await topicWords(topic)));

if (out.length !== TOPICS.length * PER_TOPIC) {
  console.error(`Expected ${TOPICS.length * PER_TOPIC} words, got ${out.length}. Not writing the file.`);
  process.exit(1);
}
mkdirSync("public/data", { recursive: true });
writeFileSync("public/data/ielts-vocab.json", JSON.stringify(out.map((v, i) => ({ id: i + 1, ...v }))));
console.log(`Wrote ${out.length} words to public/data/ielts-vocab.json`);
