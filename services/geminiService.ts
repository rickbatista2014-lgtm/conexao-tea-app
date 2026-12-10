
import { GoogleGenAI } from "@google/genai";

interface Mensagem {
  role: string;
  text: string;
}

export async function getAssistantResponse(
  history: Mensagem[],
  userMsg: string
): Promise<string> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Configure VITE_GEMINI_API_KEY no arquivo .env.local."
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const contents = [
    ...history
      .filter(
        (msg) =>
          (msg.role === "user" || msg.role === "model") &&
          msg.text.trim() !== ""
      )
      .map((msg) => ({
        role: msg.role as "user" | "model",
        parts: [{ text: msg.text }],
      })),
    {
      role: "user" as const,
      parts: [{ text: userMsg }],
    },
  ];

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents,
  });

  if (!response.text) {
    throw new Error("O Gemini não retornou uma resposta.");
  }

  return response.text;
}

