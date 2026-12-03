import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { CANONICAL_RAINBOW_TRACK, WAYPOINT_COLORS, type WaypointColor } from '../../shared';
import { rearrangeFarthestFirst, solver } from './index';

// Independent closed-form oracle: on 'roygbv' starting at 'r', greedily picking the farthest
// remaining color burns all copies of the current color (+6 each), then steps backward through
// the cyclic order [r, v, b, g, y, o], paying `6 - gap` on the transition into each new color.
const BACKWARD_COLOR_ORDER: readonly WaypointColor[] = ['r', 'v', 'b', 'g', 'y', 'o'];

function oracleRearrangedDistance(instructions: readonly WaypointColor[]): bigint {
  const counts = new Map<WaypointColor, number>();
  for (const c of instructions) counts.set(c, (counts.get(c) ?? 0) + 1);

  let curIdx = 0; // 'r'
  let total = 0n;
  for (const color of BACKWARD_COLOR_ORDER) {
    const count = counts.get(color) ?? 0;
    if (count === 0) continue;
    const targetIdx = WAYPOINT_COLORS.indexOf(color);
    const firstStep = ((targetIdx - curIdx + 5) % 6) + 1;
    total += BigInt(firstStep) + BigInt(count - 1) * 6n;
    curIdx = targetIdx;
  }
  return total;
}

function makeSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
}

describe('2026 Day 2 Part 2 solver', () => {
  it('solves all four official Fulminating Farmland Part 2 examples and exact rearrangements', () => {
    const p1 = solver.parse('rybryb');
    expect(rearrangeFarthestFirst(p1, CANONICAL_RAINBOW_TRACK).instructions.join('')).toBe('rrbbyy');
    expect(executeSolver(solver, 'rybryb').answer).toBe(32n);

    const p2 = solver.parse('vrvbvg');
    expect(rearrangeFarthestFirst(p2, CANONICAL_RAINBOW_TRACK).instructions.join('')).toBe('rvvvbg');
    expect(executeSolver(solver, 'vrvbvg').answer).toBe(33n);

    expect(executeSolver(solver, 'groovyyoyo').answer).toBe(55n);
    expect(executeSolver(solver, 'roygbvroygbvroygbv').answer).toBe(103n);
  });

  it('handles single-color programs and all 6 single-instruction boundaries', () => {
    expect(executeSolver(solver, 'r').answer).toBe(6n);
    expect(executeSolver(solver, 'o').answer).toBe(1n);
    expect(executeSolver(solver, 'y').answer).toBe(2n);
    expect(executeSolver(solver, 'g').answer).toBe(3n);
    expect(executeSolver(solver, 'b').answer).toBe(4n);
    expect(executeSolver(solver, 'v').answer).toBe(5n);
    expect(executeSolver(solver, 'oooooo').answer).toBe(31n);
  });

  it('produces exact traces with omitted, empty, and bounded maxSteps options', () => {
    const program = solver.parse('rybryb');
    const full = solver.trace!(program);
    expect(full).toHaveLength(7);
    expect(full[0]!.step).toBe(0);
    expect(full[6]!.totalDistance).toBe(32n);
    expect(full.slice(1).map((f) => f.instruction).join('')).toBe('rrbbyy');

    expect(solver.trace!(program, {})).toHaveLength(7);
    const bounded = solver.trace!(program, { maxSteps: 3 });
    expect(bounded).toHaveLength(3);
    expect(bounded[2]!.totalDistance).toBe(32n);
  });

  it('matches an independent backward-cycle oracle across 50 seeded PRNG programs', () => {
    const next = makeSeededRandom(20260202);
    for (let trial = 0; trial < 50; trial += 1) {
      const length = 1 + (next() % 180);
      let raw = '';
      for (let i = 0; i < length; i += 1) {
        raw += WAYPOINT_COLORS[next() % WAYPOINT_COLORS.length]!;
      }
      const program = solver.parse(raw);
      const expected = oracleRearrangedDistance(program.instructions);
      expect(solver.solve(program)).toBe(expected);
      const frames = solver.trace!(program, { maxSteps: 12 });
      expect(frames[frames.length - 1]!.totalDistance).toBe(expected);
    }
  });

  it('rejects invalid input and invalid trace maxSteps', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('rx')).toThrow(SyntaxError);
    expect(() => solver.trace!(solver.parse('rybryb'), { maxSteps: 0 })).toThrow(RangeError);
  });
});
