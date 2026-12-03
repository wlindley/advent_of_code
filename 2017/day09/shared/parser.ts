/** Normalizes raw puzzle input by trimming outer whitespace and rejecting empty streams. */
export function parseStream(raw: string): string {
  const stream = raw.trim();
  if (stream.length === 0) {
    throw new Error('Stream input must not be empty');
  }
  return stream;
}
