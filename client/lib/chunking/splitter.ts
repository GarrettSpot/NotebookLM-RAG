const DEFAULT_CHUNK_SIZE = 1000;
const DEFAULT_OVERLAP = 200;

function findSplitPosition(text: string): number {
  const separators = ["\n", ". ", "? ", "! ", "; ", ", ", " "];

  for (const separator of separators) {
    const index = text.lastIndexOf(separator);
    if (index > Math.floor(text.length * 0.4)) {
      return index + separator.length;
    }
  }

  return text.length;
}

export function splitTextRecursive(
  text: string,
  chunkSize = DEFAULT_CHUNK_SIZE,
  overlap = DEFAULT_OVERLAP,
): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return [];
  }

  const chunks: string[] = [];
  let start = 0;

  while (start < normalized.length) {
    let end = Math.min(start + chunkSize, normalized.length);
    let chunk = normalized.slice(start, end);

    if (end < normalized.length) {
      const splitAt = findSplitPosition(chunk);
      if (splitAt > 0 && splitAt < chunk.length) {
        end = start + splitAt;
        chunk = normalized.slice(start, end);
      }
    }

    chunk = chunk.trim();
    if (chunk) {
      chunks.push(chunk);
    }

    start += chunkSize - overlap;
  }

  return chunks;
}
