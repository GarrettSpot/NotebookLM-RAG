import OpenAI from "openai";

const EMBEDDING_MODEL = "gemini-embed-001";

export async function createGeminiEmbeddings(
  inputs: string | string[],
): Promise<number[][]> {
  const openai = new OpenAI({ apiKey: process.env.GOOGLE_API_KEY });
  const normalizedInputs = Array.isArray(inputs) ? inputs : [inputs];
  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: normalizedInputs,
  });

  return response.data.map((item) => item.embedding as number[]);
}
