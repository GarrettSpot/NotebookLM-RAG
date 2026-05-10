"use client";

import { useEffect, useMemo, useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { ChatPanel } from "@/components/ChatPanel";
import { DocumentSidebar } from "@/components/DocumentSidebar";
import { SourcePanel } from "@/components/SourcePanel";
import type { DocumentRecord, SourceSegment } from "@/types";

export default function Home() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [sources, setSources] = useState<SourceSegment[]>([]);
  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeDocument = useMemo(
    () => documents.find((document) => document.id === activeDocumentId) ?? null,
    [activeDocumentId, documents],
  );

  const loadDocuments = async () => {
    setLoadingDocuments(true);
    setError(null);

    try {
      const response = await fetch("/api/documents");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load documents.");
      }

      setDocuments(data);
      if (!data.find((item: DocumentRecord) => item.id === activeDocumentId)) {
        setActiveDocumentId(data.length ? data[0].id : null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load documents.");
    } finally {
      setLoadingDocuments(false);
    }
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const handleDelete = async (documentId: string) => {
    try {
      const response = await fetch("/api/documents", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Failed to delete document.");
      }
      if (activeDocumentId === documentId) {
        setActiveDocumentId(null);
      }
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 lg:flex-row">
        <section className="flex-1 space-y-6">
          <div className="rounded-4xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="max-w-3xl space-y-4">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">NotebookLM-style RAG</p>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950">Document question answering with Gemini and Supabase.</h1>
              <p className="text-base leading-7 text-slate-600">
                Upload PDFs or text documents, index them with embeddings, and ask natural language questions with grounded answers.
              </p>
            </div>
          </div>
          <FileUpload onUpload={loadDocuments} />
          <ChatPanel documentId={activeDocument?.id ?? null} onSourcesUpdate={setSources} />
          <SourcePanel sources={sources} />
        </section>

        <div className="w-full lg:w-[360px]">
          <DocumentSidebar
            documents={documents}
            activeDocumentId={activeDocument?.id ?? null}
            onSelect={setActiveDocumentId}
            onDelete={handleDelete}
          />
          {loadingDocuments ? (
            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">Loading documents…</div>
          ) : error ? (
            <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">{error}</div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
