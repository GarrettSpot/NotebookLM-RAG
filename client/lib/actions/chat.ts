import type { DocumentChunkRecord } from "@/types";
import { buildRagPrompt } from "@/lib/prompts/rag";
import { searchDocumentChunks } from "@/lib/retrieval/supabase";

export async function getChatContext(
  question: string,
  documentId?: string,
): Promise<{ prompt: string; sources: DocumentChunkRecord[] }> {
  const sources = await searchDocumentChunks(question, 5, documentId);
  const prompt = buildRagPrompt(question, sources);
  return { prompt, sources };
}
