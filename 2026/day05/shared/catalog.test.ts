import { describe, expect, it } from 'vitest';
import { parseMicrowaveButtons } from './buttons';
import { exploreReachable } from './catalog';

const EXAMPLE_INPUT = '[9] [*9] [/2] [1->9] [oct] [bksp]';

const EXPECTED_EXAMPLE_VALUES: readonly bigint[] = [
  0n, 1n, 2n, 4n, 5n, 8n, 9n, 11n, 13n, 36n, 40n,
  49n, 81n, 89n, 99n, 119n, 121n, 143n, 729n, 819n, 891n, 999n,
];

function applyTokenOracle(value: bigint, token: string): bigint {
  const inner = token.slice(1, -1);
  if (inner === 'oct') return BigInt(value.toString(8));
  if (inner === 'bksp') {
    const s = value.toString();
    return s.length <= 1 ? 0n : BigInt(s.slice(0, -1));
  }
  if (inner.startsWith('*')) return value * BigInt(inner.slice(1));
  if (inner.startsWith('/')) return value / BigInt(inner.slice(1));
  if (inner.includes('->')) {
    const [a, b] = inner.split('->');
    return BigInt(value.toString().replaceAll(a!, b!));
  }
  return value === 0n ? BigInt(inner) : BigInt(value.toString() + inner);
}

function bruteForceReachableOracle(
  tokens: readonly string[],
  maxPresses: number,
  initialValue: bigint,
): ReadonlySet<bigint> {
  const seen = new Set<bigint>([initialValue]);
  const visit = (val: bigint, depth: number): void => {
    if (depth === maxPresses) return;
    for (const token of tokens) {
      const next = applyTokenOracle(val, token);
      seen.add(next);
      visit(next, depth + 1);
    }
  };
  visit(initialValue, 0);
  return seen;
}

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('2026 day05 shared reachable catalog', () => {
  it('matches the official example values, depth counts, sum, and valid paths', () => {
    const buttons = parseMicrowaveButtons(EXAMPLE_INPUT);
    const catalog = exploreReachable(buttons, 3, 0n);

    expect(Object.isFrozen(catalog)).toBe(true);
    expect(catalog.size).toBe(22);
    expect(catalog.maxDepth).toBe(3);
    expect(catalog.levelCounts).toEqual([1, 1, 4, 16]);
    expect(catalog.sum).toBe(4268n);

    const sorted = [...catalog.values].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    expect(sorted).toEqual(EXPECTED_EXAMPLE_VALUES);

    const buttonByLabel = new Map(buttons.map((b) => [b.label, b]));
    for (const value of catalog.values) {
      expect(catalog.has(value)).toBe(true);
      const entry = catalog.entryOf(value)!;
      const path = catalog.reconstructPath(value);
      expect(path.length).toBe(entry.depth);
      let current = 0n;
      for (const step of path) {
        expect(step.before).toBe(current);
        current = buttonByLabel.get(step.buttonLabel)!.apply(current);
        expect(step.after).toBe(current);
      }
      expect(current).toBe(value);
    }

    expect(catalog.has(777n)).toBe(false);
    expect(catalog.entryOf(777n)).toBeUndefined();
    expect(() => catalog.reconstructPath(777n)).toThrow(/not reachable/i);
  });

  it('handles zero presses, stalled frontiers, and invalid parameters', () => {
    const buttons = parseMicrowaveButtons('[bksp] [oct]');
    const zeroCatalog = exploreReachable(buttons, 0, 0n);
    expect(zeroCatalog.size).toBe(1);
    expect(zeroCatalog.sum).toBe(0n);
    expect(zeroCatalog.levelCounts).toEqual([1]);

    const stalledCatalog = exploreReachable(buttons, 3, 0n);
    expect(stalledCatalog.size).toBe(1);
    expect(stalledCatalog.levelCounts).toEqual([1, 0, 0, 0]);
    expect(stalledCatalog.entries.size).toBe(1);

    expect(() => exploreReachable(buttons, -1, 0n)).toThrow(/non-negative integer/i);
    expect(() => exploreReachable(buttons, 1.5, 0n)).toThrow(/non-negative integer/i);
    expect(() => exploreReachable(buttons, 2, -1n)).toThrow(/non-negative/i);
  });

  it('matches an independent brute-force oracle across 40 seeded button sets', () => {
    const rand = createPrng(20260501);
    const pool = [
      '[0]', '[3]', '[5]', '[9]', '[12]',
      '[*2]', '[*7]', '[*11]',
      '[/2]', '[/3]', '[/7]',
      '[0->1]', '[1->9]', '[3->0]', '[9->4]',
      '[oct]', '[bksp]',
    ];

    for (let trial = 0; trial < 40; trial += 1) {
      const count = 3 + Math.floor(rand() * 4);
      const tokens: string[] = [];
      for (let i = 0; i < count; i += 1) {
        tokens.push(pool[Math.floor(rand() * pool.length)]!);
      }
      const maxPresses = 1 + (trial % 4);
      const initial = trial % 5 === 0 ? BigInt(trial) : 0n;

      const expectedSet = bruteForceReachableOracle(tokens, maxPresses, initial);
      let expectedSum = 0n;
      for (const v of expectedSet) expectedSum += v;

      const catalog = exploreReachable(parseMicrowaveButtons(tokens.join(' ')), maxPresses, initial);
      expect(catalog.size).toBe(expectedSet.size);
      expect(catalog.sum).toBe(expectedSum);
    }
  });
});
