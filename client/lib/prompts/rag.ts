export function buildRagPrompt(
  question: string,
  chunks: { content: string; chunk_index: number; similarity: number }[],
): string {
  const context = chunks
    .map(
      (chunk) =>
        `SOURCE ${chunk.chunk_index + 1} (similarity: ${chunk.similarity.toFixed(3)}):\n${chunk.content}`,
    )
    .join("\n\n----\n\n");

  return `
You are a grounded information assistant. Use only the context provided from the uploaded documents.
Do not hallucinate or invent details.
If the answer is not present in the documented context, respond exactly with:
"I could not find this information in the uploaded document."

Context:
${context}

Question:
${question}

Answer the question based on the context. If you quote any information, keep it short and accurate.
`.trim();
}
