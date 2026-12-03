import { selectTopK } from '../../../shared/core';

export { selectTopK };

/** Frequency count recorded for a single non-negative BigInt container ID. */
export interface IdFrequency {
  readonly id: bigint;
  readonly count: number;
}

/** Comparator ordering frequencies so better-ranked entries compare negative. */
export type FrequencyComparator = (a: IdFrequency, b: IdFrequency) => number;

/** Orders two BigInts in ascending numeric order. */
export function compareBigIntAsc(a: bigint, b: bigint): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Ranks higher counts first and breaks ties by smaller container ID ascending. */
export function compareMostCommon(a: IdFrequency, b: IdFrequency): number {
  const countDiff = b.count - a.count;
  return countDiff !== 0 ? countDiff : compareBigIntAsc(a.id, b.id);
}

/** Ranks lower counts first and breaks ties by smaller container ID ascending. */
export function compareLeastCommon(a: IdFrequency, b: IdFrequency): number {
  const countDiff = a.count - b.count;
  return countDiff !== 0 ? countDiff : compareBigIntAsc(a.id, b.id);
}

/** Tallies BigInt occurrences using a prototype-safe Map and returns frozen entries. */
export function tallyIdFrequencies(ids: Iterable<bigint>): readonly IdFrequency[] {
  const counts = new Map<bigint, number>();
  for (const id of ids) {
    const prev = counts.get(id);
    counts.set(id, prev === undefined ? 1 : prev + 1);
  }
  const entries: IdFrequency[] = [];
  for (const [id, count] of counts) {
    entries.push(Object.freeze({ id, count }));
  }
  return Object.freeze(entries);
}

/** Computes the exact BigInt product across all entry IDs. */
export function multiplyIds(entries: Iterable<{ readonly id: bigint }>): bigint {
  let product = 1n;
  for (const entry of entries) {
    product *= entry.id;
  }
  return product;
}
