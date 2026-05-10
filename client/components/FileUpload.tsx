"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type UploadProps = {
  onUpload: () => Promise<void>;
};

export function FileUpload({ onUpload }: UploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (nextFile: File | null) => {
    if (!nextFile) {
      setFile(null);
      return;
    }

    const accept = ["application/pdf", "text/plain"];
    const isPdf = nextFile.type === "application/pdf" || nextFile.name.endsWith(".pdf");
    const isText = nextFile.type === "text/plain" || nextFile.name.endsWith(".txt");

    if (!isPdf && !isText) {
      setError("Only PDF and TXT documents are supported.");
      setFile(null);
      return;
    }

    setError(null);
    setFile(nextFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a document before uploading.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error || "Upload failed.");
      }

      setFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      await onUpload();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Upload document</h2>
          <p className="text-sm text-slate-600">
            Add a PDF or TXT file and convert it into an indexed knowledge source.
          </p>
        </div>
        <Button onClick={handleUpload} disabled={!file || uploading}>
          {uploading ? "Uploading…" : "Upload"}
        </Button>
      </div>
      <div className={cn("rounded-3xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-700", file && "border-slate-500")}> 
        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 text-center">
          <span className="text-sm font-medium text-slate-900">Drop your document here or click to select</span>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.txt"
            className="hidden"
            onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
          />
          <Button type="button" onClick={() => inputRef.current?.click()}>
            Choose file
          </Button>
        </label>
        {file ? (
          <div className="mt-3 rounded-2xl bg-slate-100 px-4 py-3 text-slate-900">
            <p className="text-sm font-medium">{file.name}</p>
            <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        ) : null}
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
