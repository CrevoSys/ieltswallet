import { GoogleGenerativeAI } from "@google/generative-ai";

// gemini-2.5-flash is no longer available to new API keys.
export const GEMINI_MODEL = "gemini-3.8-flash";

const getGenAI = () => {
  // Server-only key: never use a NEXT_PUBLIC_ variable, it ships to the browser.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please set GEMINI_API_KEY in your environment variables.");
  }
  return new GoogleGenerativeAI(apiKey);
};

/** Sends one prompt in JSON mode and returns the parsed object. Throws on bad JSON. */
export const generateJson = async <T>(prompt: string): Promise<T> => {
  const model = getGenAI().getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: { responseMimeType: "application/json" },
  });
  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text()) as T;
};

/** Prompt line telling the model which language to write explanations in ("bn" = Bengali, otherwise English). */
export const feedbackLanguageLine = (language?: unknown) =>
  language === "bn"
    ? "Write every explanation (each \"reason\") in Bengali (বাংলা)."
    : "Write every explanation (each \"reason\") in English.";
