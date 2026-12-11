import { describe, expect, it } from 'vitest';
import { applyInstruction, executeProgram, matchesGuard } from './instruction';
import { parseWarehouseProgram } from './parser';

const EXAMPLE_PROGRAM = [
  'acc = acc + 48 if acc < 460',
  'acc = 1538 - acc',
  'acc = 2109 - acc if acc > 1055',
  'acc = acc + 513',
  'acc = acc + -8 if acc > 1554',
  'acc = 3937 - acc',
  'acc = 4773 - acc if acc > 2385',
  'acc = acc + 1 if acc > 2380',
  'acc = 4765 - acc if acc < 2382',
  'acc = acc + -1 if acc < 2384',
  'acc = 4769 - acc if acc < 2385',
  'acc = acc + -359',
].join('\n');

function splitRefExecute(raw: string, start: bigint): bigint {
  let acc = start;
  for (const rawLine of raw.trim().split(/\r?\n/)) {
    const tokens = rawLine.trim().split(/\s+/);
    const expr = tokens[2]!;
    const rhs = tokens[4]!;
    const hasCond = tokens.length > 5;
    let run = true;
    if (hasCond) {
      const y = BigInt(tokens[8]!);
      run = tokens[7] === '<' ? acc < y : acc > y;
    }
    if (run) acc = expr === 'acc' ? acc + BigInt(rhs) : BigInt(expr) - acc;
  }
  return acc;
}

function nextRand(rng: { s: number }): number {
  rng.s = (Math.imul(rng.s, 1664525) + 1013904223) >>> 0;
  return rng.s;
}

function buildRandomProgram(seed: number): string {
  const rng = { s: seed >>> 0 };
  const lines: string[] = [];
  for (let i = 0; i < 20; i += 1) {
    const val = BigInt((nextRand(rng) % 4000) - 2000);
    const body = nextRand(rng) % 2 === 0 ? `acc = acc + ${val}` : `acc = ${val} - acc`;
    const gMode = nextRand(rng) % 3;
    if (gMode === 0) lines.push(body);
    else lines.push(`${body} if acc ${gMode === 1 ? '<' : '>'} ${(nextRand(rng) % 3000) - 1500}`);
  }
  return lines.join('\n');
}

describe('2026 day11 shared instruction evaluation', () => {
  it('evaluates guards (including strict equality) and prose walkthrough examples', () => {
    expect(matchesGuard(10n, null)).toBe(true);
    expect(matchesGuard(90n, { op: '<', threshold: 100n })).toBe(true);
    expect(matchesGuard(100n, { op: '<', threshold: 100n })).toBe(false);
    expect(matchesGuard(100n, { op: '>', threshold: 100n })).toBe(false);
    expect(matchesGuard(101n, { op: '>', threshold: 100n })).toBe(true);

    const prose = parseWarehouseProgram('acc = acc + -3\nacc = 93 - acc');
    const r0 = applyInstruction(11n, prose.instructions[0]!);
    expect(r0).toEqual({ after: 8n, applied: true });
    expect(applyInstruction(r0.after, prose.instructions[1]!)).toEqual({ after: 85n, applied: true });

    const ex = executeProgram(parseWarehouseProgram(EXAMPLE_PROGRAM), 2026n);
    expect(Object.isFrozen(ex)).toBe(true);
    expect(ex.finalValue).toBe(3545n);
    expect(ex.appliedCount).toBe(6);
  });

  it('matches an independent token-splitting interpreter across 30 seeded random programs', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const raw = buildRandomProgram(seed);
      const res = executeProgram(parseWarehouseProgram(raw), BigInt(seed * 137 - 1000));
      expect(res.finalValue).toBe(splitRefExecute(raw, BigInt(seed * 137 - 1000)));
    }
  });
});
