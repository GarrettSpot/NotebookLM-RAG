import OpenAI from "openai";

export const GEMINI_MODEL = "gemma-3.31b";

export async function createResponseStream(prompt: string) {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("Missing GOOGLE_API_KEY environment variable");
  }
  const openai = new OpenAI({ apiKey: process.env.GOOGLE_API_KEY });
  return await openai.responses.create({
    model: GEMINI_MODEL,
    input: prompt,
    temperature: 0,
    max_output_tokens: 1024,
    stream: true,
  });
}
