import { z } from "zod";
import { extractTextFromPdf } from "@/lib/pdf/parser";
import { splitTextRecursive } from "@/lib/chunking/splitter";
import { createGeminiEmbeddings } from "@/lib/embeddings/embeddings";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { DocumentRecord } from "@/types";

const docUploadSchema = z.object({
  filename: z.string().min(1),
  contentType: z.string(),
});

export async function listDocuments(): Promise<DocumentRecord[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("documents")
    .select("id, filename, storage_path, uploaded_at, metadata");

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function deleteDocument(documentId: string) {
  const response = (await getSupabaseAdmin()
    .from("documents")
    .select("storage_path")
    .eq("id", documentId)
    .single()) as { data: { storage_path: string } | null; error: any };

  if (response.data?.storage_path) {
    await getSupabaseAdmin().storage.from("documents").remove([response.data.storage_path]);
  }

  const { error } = await getSupabaseAdmin()
    .from("documents")
    .delete()
    .eq("id", documentId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function uploadDocument(file: File): Promise<DocumentRecord> {
  const schema = docUploadSchema.parse({
    filename: file.name,
    contentType: file.type,
  });

  const raw = await file.arrayBuffer();
  const buffer = Buffer.from(raw);

  let text = "";
  if (schema.contentType === "application/pdf" || file.name.endsWith(".pdf")) {
    text = await extractTextFromPdf(raw);
  } else {
    text = buffer.toString("utf-8");
  }

  if (!text.trim()) {
    throw new Error("Uploaded file contains no readable text.");
  }

  const chunks = splitTextRecursive(text);
  if (!chunks.length) {
    throw new Error("Failed to split document text into chunks.");
  }

  const storagePath = `uploads/${Date.now()}-${schema.filename}`;
  const uploadResult = await getSupabaseAdmin().storage
    .from("documents")
    .upload(storagePath, buffer, { upsert: true });

  if (uploadResult.error) {
    throw new Error(uploadResult.error.message);
  }

  const insertResponse = await getSupabaseAdmin()
    .from("documents")
    .insert([
      {
        filename: schema.filename,
        storage_path: storagePath,
        metadata: {
          content_type: schema.contentType,
          size: raw.byteLength,
        },
      },
    ])
    .select("id, filename, storage_path, uploaded_at, metadata")
    .single() as Promise<{ data: DocumentRecord | null; error: any }>;

  const created = insertResponse.data;

  if (!created?.id) {
    throw new Error("Could not create document record.");
  }

  const embeddings = await createGeminiEmbeddings(chunks);
  const chunkRows = chunks.map((chunk, index) => ({
    document_id: created.id,
    content: chunk,
    chunk_index: index,
    metadata: {
      source: schema.filename,
      chunk_id: index,
    },
    embedding: embeddings[index],
  }));

  const { error: chunkError } = await getSupabaseAdmin()
    .from("document_chunks")
    .insert(chunkRows);

  if (chunkError) {
    throw new Error(chunkError.message);
  }

  return created;
}
