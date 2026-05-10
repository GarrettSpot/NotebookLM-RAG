import { getSupabaseAdmin } from "@/lib/supabase/server";
import { createGeminiEmbeddings } from "@/lib/embeddings/embeddings";
import type { DocumentChunkRecord } from "@/types";

export async function searchDocumentChunks(
  query: string,
  topK = 4,
  documentId?: string,
): Promise<DocumentChunkRecord[]> {
  const [queryEmbedding] = await createGeminiEmbeddings(query);
  const { data, error } = await (getSupabaseAdmin() as any)
    .rpc("match_document_chunks", {
      query_embedding: queryEmbedding,
      top_k: topK,
      target_document_id: documentId ?? null,
    })
    .select("id, document_id, content, metadata, chunk_index, similarity");

  if (error) {
    throw new Error(error.message);
  }

  const results = Array.isArray(data) ? data : [data].filter(Boolean);
  return results.map((row: any) => ({
    id: row.id,
    document_id: row.document_id,
    content: row.content,
    metadata: row.metadata,
    chunk_index: row.chunk_index,
    similarity: Number(row.similarity) ?? 0,
  }));
}
