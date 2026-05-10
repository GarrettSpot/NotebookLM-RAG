"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SourceSegment } from "@/types";

type ChatPanelProps = {
  documentId: string | null;
  onSourcesUpdate: (sources: SourceSegment[]) => void;
};

type SseEvent = {
  event: string;
  data: string;
};

function parseSseChunk(chunk: string): SseEvent | null {
  const lines = chunk.split("\n");
  let event = "message";
  let data = "";

  for (const line of lines) {
    if (line.startsWith("event:")) {
      event = line.replace("event:", "").trim();
    }
    if (line.startsWith("data:")) {
      data += `${line.replace("data:", "").trim()}\n`;
    }
  }

  data = data.replace(/\\n/g, "\n").trim();
  if (!data) {
    return null;
  }

  return { event, data };
}

export function ChatPanel({ documentId, onSourcesUpdate }: ChatPanelProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!question.trim()) {
      return;
    }

    setError(null);
    setIsLoading(true);
    setAnswer("");
    onSourcesUpdate([]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), documentId }),
      });

      if (!response.ok || !response.body) {
        const payload = await response.json();
        throw new Error(payload?.error || "Unable to query document.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let boundary = buffer.indexOf("\n\n");
        while (boundary !== -1) {
          const chunk = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          const event = parseSseChunk(chunk);

          if (event) {
            if (event.event === "message") {
              setAnswer((current) => current + event.data);
            }
            if (event.event === "sources") {
              try {
                const sources = JSON.parse(event.data) as SourceSegment[];
                onSourcesUpdate(sources);
              } catch {
                // ignore invalid metadata
              }
            }
            if (event.event === "error") {
              setError(event.data);
            }
          }
          boundary = buffer.indexOf("\n\n");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chat failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-slate-950">Ask your documents</h2>
        <p className="text-sm leading-6 text-slate-600">
          Send a question to the selected document. The answer is grounded in retrieved chunks.
        </p>
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={documentId ? "Ask something about the selected document..." : "Upload a document first to enable retrieval."}
          disabled={!documentId || isLoading}
        />
        <div className="flex items-center justify-end">
          <Button type="submit" disabled={!documentId || isLoading}>
            {isLoading ? "Generating…" : "Send"}
          </Button>
        </div>
      </form>
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm leading-6 text-slate-700">
        {error ? (
          <p className="text-red-600">{error}</p>
        ) : answer ? (
          <p>{answer}</p>
        ) : (
          <p className="text-slate-500">Answers appear here once the model returns grounded content.</p>
        )}
      </div>
    </section>
  );
}
