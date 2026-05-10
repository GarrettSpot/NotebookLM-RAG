import type { SourceSegment } from "@/types";

type SourcePanelProps = {
  sources: SourceSegment[];
};

export function SourcePanel({ sources }: SourcePanelProps) {
  if (!sources.length) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
        The assistant will surface citation snippets from the retrieved document chunks here.
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Sources</h2>
          <p className="text-sm text-slate-600">Relevant snippets used to produce the answer.</p>
        </div>
      </div>
      <div className="space-y-3">
        {sources.map((source, index) => (
          <div key={`${source.chunkIndex}-${index}`} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-slate-900">Chunk {source.chunkIndex + 1}</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">{source.content}</p>
            <p className="mt-3 text-xs uppercase tracking-[0.18em] text-slate-400">Similarity {source.similarity.toFixed(3)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
