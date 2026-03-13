import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyDiiDHFnlIl5XjO4soIncNhvU2mGnjJNRM";

const getGenAI = () => {
  if (!API_KEY) {
    throw new Error("Gemini API Key is missing. Please add NEXT_PUBLIC_GEMINI_API_KEY to your .env.local file.");
  }
  return new GoogleGenerativeAI(API_KEY);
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
