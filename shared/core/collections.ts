/** Tallies item occurrences into a prototype-safe Map preserving first-seen key order. */
export function countFrequencies<T>(items: Iterable<T>): Map<T, number> {
  const counts = new Map<T, number>();
  for (const item of items) {
    const prev = counts.get(item);
    counts.set(item, prev === undefined ? 1 : prev + 1);
  }
  return counts;
}
