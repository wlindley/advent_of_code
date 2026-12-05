import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { parseMicrowaveButtons } from './buttons';
import { BoundedMicrowaveSolver, exploreBoundedReachable } from './bounded';

const EXAMPLE_INPUT = '[9] [*9] [/2] [1->9] [oct] [bksp]';

function applyTokenOracle(value: bigint, token: string): bigint {
  const inner = token.slice(1, -1);
  if (inner === 'oct') return BigInt(value.toString(8));
  if (inner === 'bksp') return value / 10n;
  if (inner.startsWith('*')) return value * BigInt(inner.slice(1));
  if (inner.startsWith('/')) return value / BigInt(inner.slice(1));
  if (inner.includes('->')) {
    const [a, b] = inner.split('->');
    return BigInt(value.toString().replaceAll(a!, b!));
  }
  return value === 0n ? BigInt(inner) : BigInt(value.toString() + inner);
}

function fixedPointClosureOracle(
  tokens: readonly string[],
  maxDisplayValue: bigint,
  initialValue: bigint,
): ReadonlySet<bigint> {
  const seen = new Set<bigint>([initialValue]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const value of [...seen]) {
      for (const token of tokens) {
        const next = applyTokenOracle(value, token);
        if (next <= maxDisplayValue && !seen.has(next)) {
          seen.add(next);
          changed = true;
        }
      }
    }
  }
  return seen;
}

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('2026 day05 shared bounded reachability', () => {
  it('solves the official 4-digit example to 35332647 and replays shortest paths', () => {
    const buttons = parseMicrowaveButtons(EXAMPLE_INPUT);
    const catalog = exploreBoundedReachable(buttons, 9999n, 0n);

    expect(catalog.size).toBe(8040);
    expect(catalog.maxDepth).toBe(15);
    expect(catalog.sum).toBe(35332647n);

    const buttonByLabel = new Map(buttons.map((b) => [b.label, b]));
    const sampleTargets = [
      catalog.values[0]!,
      catalog.values[1]!,
      catalog.values[Math.floor(catalog.size / 2)]!,
      catalog.values[catalog.size - 1]!,
    ];
    for (const target of sampleTargets) {
      const path = catalog.reconstructPath(target);
      expect(path.length).toBe(catalog.entryOf(target)!.depth);
      let current = 0n;
      for (const step of path) {
        expect(step.before).toBe(current);
        current = buttonByLabel.get(step.buttonLabel)!.apply(current);
        expect(current <= 9999n).toBe(true);
        expect(step.after).toBe(current);
      }
      expect(current).toBe(target);
    }
  });

  it('enforces display cap no-op behavior and validates bounds', () => {
    const doubleButtons = parseMicrowaveButtons('[*2]');
    const from4096 = exploreBoundedReachable(doubleButtons, 9999n, 4096n);
    expect([...from4096.values]).toEqual([4096n, 8192n]);
    expect(from4096.levelCounts).toEqual([1, 1]);

    const from8192 = exploreBoundedReachable(doubleButtons, 9999n, 8192n);
    expect([...from8192.values]).toEqual([8192n]);
    expect(from8192.maxDepth).toBe(0);

    expect(() => exploreBoundedReachable(doubleButtons, -1n, 0n)).toThrow(/non-negative/i);
    expect(() => exploreBoundedReachable(doubleButtons, 99n, -1n)).toThrow(/between 0/i);
    expect(() => exploreBoundedReachable(doubleButtons, 99n, 100n)).toThrow(/between 0/i);
  });

  it('matches an independent fixed-point closure oracle across 25 seeded button sets', () => {
    const rand = createPrng(20260502);
    const pool = [
      '[0]', '[3]', '[5]', '[9]',
      '[*2]', '[*7]', '[*9]',
      '[/2]', '[/3]',
      '[0->1]', '[1->9]', '[9->4]',
      '[oct]', '[bksp]',
    ];

    for (let trial = 0; trial < 25; trial += 1) {
      const count = 3 + Math.floor(rand() * 4);
      const tokens: string[] = [];
      for (let i = 0; i < count; i += 1) {
        tokens.push(pool[Math.floor(rand() * pool.length)]!);
      }
      const cap = trial % 3 === 0 ? 99n : 999n;
      const expected = fixedPointClosureOracle(tokens, cap, 0n);
      let expectedSum = 0n;
      for (const v of expected) expectedSum += v;

      const catalog = exploreBoundedReachable(parseMicrowaveButtons(tokens.join(' ')), cap, 0n);
      expect(catalog.size).toBe(expected.size);
      expect(catalog.sum).toBe(expectedSum);
    }
  });

  it('executes BoundedMicrowaveSolver and samples traces with endpoint fidelity', () => {
    const solver = new BoundedMicrowaveSolver(9999n, 0n);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('35332647');

    const parsed = solver.parse(EXAMPLE_INPUT);
    const defaultTrace = solver.trace(parsed);
    expect(defaultTrace.length).toBe(120);
    expect(defaultTrace[0]?.discoveredValue).toBe(0n);
    expect(defaultTrace.at(-1)?.runningSum).toBe(35332647n);
    expect(defaultTrace.at(-1)?.discoveredCount).toBe(8040);

    const smallTrace = solver.trace(parsed, { maxSteps: 5 });
    expect(smallTrace.length).toBe(5);
    expect(smallTrace.at(-1)?.runningSum).toBe(35332647n);

    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(/positive integer/i);
  });
});
