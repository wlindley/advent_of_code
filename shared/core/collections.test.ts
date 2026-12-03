import { describe, expect, it } from 'vitest';
import { countFrequencies } from './collections';

describe('countFrequencies', () => {
  it('tallies items into a prototype-safe Map preserving first-seen key order', () => {
    expect([...countFrequencies<string>([]).entries()]).toEqual([]);
    const counts = countFrequencies(['b', 'a', 'b', 'toString', 'a', 'b']);
    expect([...counts.entries()]).toEqual([
      ['b', 3],
      ['a', 2],
      ['toString', 1],
    ]);
    expect([...countFrequencies([57n, 43n, 57n]).entries()]).toEqual([
      [57n, 2],
      [43n, 1],
    ]);
  });
});
