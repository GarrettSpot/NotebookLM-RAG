export type DocumentRecord = {
  id: string;
  filename: string;
  storage_path: string;
  uploaded_at: string;
  metadata: Record<string, unknown> | null;
};

export type DocumentChunkRecord = {
  id: string;
  document_id: string;
  content: string;
  metadata: Record<string, unknown> | null;
  chunk_index: number;
  similarity: number;
};

export type SourceSegment = {
  content: string;
  similarity: number;
  chunkIndex: number;
};

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  text: string;
};
