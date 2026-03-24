
import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = "gemini-3-flash-preview";

export async function optimizeReadability(text: string, targetGrade: string = "8th Grade"): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    You are an expert editor specializing in readability and clear communication.
    Your task is to rewrite the following text to be highly readable, aiming for a ${targetGrade} level.
    
    Follow these strict rules:
    1. Use short, punchy sentences.
    2. Use simple, common words instead of complex jargon.
    3. Use active voice exclusively.
    4. Remove unnecessary adverbs and filler words.
    5. Maintain the original meaning and core information perfectly.
    6. Do not add any meta-commentary or explanations. Just output the rewritten text.
    
    TEXT TO REWRITE:
    """
    ${text}
    """
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    
    return response.text || "Failed to generate optimized text.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to optimize text. Please check your connection and API key.");
  }
}
