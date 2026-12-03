import { describe, expect, it } from 'vitest';
import {
  compareBigIntAsc,
  compareMostCommon,
  multiplyIds,
  selectTopK,
  tallyIdFrequencies,
  type IdFrequency,
} from './frequency';

describe('frequency helpers', () => {
  it('compares BigInts in ascending order', () => {
    expect(compareBigIntAsc(2n, 9n)).toBe(-1);
    expect(compareBigIntAsc(9n, 2n)).toBe(1);
    expect(compareBigIntAsc(5n, 5n)).toBe(0);
  });

  it('orders frequencies by count descending then ID ascending', () => {
    const a: IdFrequency = { id: 10n, count: 4 };
    const b: IdFrequency = { id: 20n, count: 2 };
    const c: IdFrequency = { id: 5n, count: 4 };

    expect(compareMostCommon(a, b)).toBeLessThan(0);
    expect(compareMostCommon(b, a)).toBeGreaterThan(0);
    expect(compareMostCommon(c, a)).toBeLessThan(0);
    expect(compareMostCommon(a, c)).toBeGreaterThan(0);
    expect(compareMostCommon(a, a)).toBe(0);
  });

  it('tallies BigInt frequencies including zero and large IDs into frozen entries', () => {
    expect(tallyIdFrequencies([])).toEqual([]);

    const huge = 1n << 80n;
    const result = tallyIdFrequencies([0n, huge, 7n, 0n, huge, huge]);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result).toEqual([
      { id: 0n, count: 2 },
      { id: huge, count: 3 },
      { id: 7n, count: 1 },
    ]);
    for (const entry of result) {
      expect(Object.isFrozen(entry)).toBe(true);
    }
  });

  it('selects top k items best-first and validates k', () => {
    const entries = tallyIdFrequencies([4n, 4n, 4n, 9n, 1n, 1n, 2n, 2n, 5n]);
    const top2 = selectTopK(entries, 2, compareMostCommon);
    expect(Object.isFrozen(top2)).toBe(true);
    expect(top2).toEqual([
      { id: 4n, count: 3 },
      { id: 1n, count: 2 },
    ]);

    const all = selectTopK(entries, 10, compareMostCommon);
    expect(all.map((entry) => entry.id)).toEqual([4n, 1n, 2n, 5n, 9n]);

    for (const badK of [0, -1, 1.5, Number.NaN]) {
      expect(() => selectTopK(entries, badK, compareMostCommon)).toThrow(RangeError);
    }
  });

  it('multiplies entry IDs as BigInt', () => {
    expect(multiplyIds([])).toBe(1n);
    expect(multiplyIds([{ id: 57n }, { id: 43n }, { id: 76n }])).toBe(186276n);
    expect(multiplyIds([{ id: 0n }, { id: 1n << 70n }])).toBe(0n);
  });
});
