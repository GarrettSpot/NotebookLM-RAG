"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import type { DocumentRecord } from "@/types";

type DocumentSidebarProps = {
  documents: DocumentRecord[];
  activeDocumentId: string | null;
  onSelect: (documentId: string | null) => void;
  onDelete: (documentId: string) => Promise<void>;
};

export function DocumentSidebar({
  documents,
  activeDocumentId,
  onSelect,
  onDelete,
}: DocumentSidebarProps) {
  const empty = useMemo(() => documents.length === 0, [documents]);

  return (
    <aside className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Documents</h2>
          <p className="text-sm text-slate-600">Select a document to query its contents.</p>
        </div>
      </div>
      {empty ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-500">
          No documents uploaded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((document) => (
            <div
              key={document.id}
              className={`rounded-3xl border p-4 transition ${
                document.id === activeDocumentId
                  ? "border-slate-900 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-950"
              }`}>
              <div className="flex items-start justify-between gap-4">
                <button
                  type="button"
                  className="text-left"
                  onClick={() => onSelect(document.id)}
                >
                  <p className="font-semibold">{document.filename}</p>
                  <p className="text-xs text-slate-500">Uploaded {new Date(document.uploaded_at).toLocaleString()}</p>
                </button>
                <Button
                  type="button"
                  onClick={() => onDelete(document.id)}
                  className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
