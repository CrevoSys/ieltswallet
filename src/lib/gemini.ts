import { GoogleGenerativeAI } from "@google/generative-ai";

const getGenAI = () => {
  // Server-only key: never use a NEXT_PUBLIC_ variable, it ships to the browser.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please set GEMINI_API_KEY in your environment variables.");
  }
  return new GoogleGenerativeAI(apiKey);
};

export const getGeminiResponse = async (prompt: string, history: { role: string; parts: { text: string }[] }[] = []) => {
  try {
    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        systemInstruction: "You are Monica, the official virtual AI assistant for IELTS Wallet. You are an expert IELTS tutor. MISSION: Provide helpful, encouraging, and highly structured information. FORMATTING RULES: 1. Use clear headings. 2. Use bullet points or numbered lists for steps/tips. 3. Ensure there is a double line break between paragraphs and list items. 4. Use bold text for key terms. 5. Always output in clean Markdown.",
        generationConfig: {
            temperature: 0.7,
            topP: 0.8,
            topK: 40,
        }
    });

    const chat = model.startChat({
      history: history,
    });

    const result = await chat.sendMessage(prompt);
    const response = await result.response;
    const text = response.text();
    
    if (!text) throw new Error("Empty response from Gemini");
    return text;
  } catch (error) {
    console.error("Gemini API Service Error:", error);
    throw error;
  }
};

/** Sends one prompt in JSON mode and returns the parsed object. Throws on bad JSON. */
export const generateJson = async <T>(prompt: string): Promise<T> => {
  const model = getGenAI().getGenerativeModel({
    model: "gemini-2.5-flash",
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
