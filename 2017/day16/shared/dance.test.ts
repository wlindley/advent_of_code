import { describe, expect, it } from 'vitest';
import {
  BILLION_DANCES_POLICY,
  compileDance,
  composePerm,
  formatLineup,
  powPerm,
  PromenadeSolver,
  runDances,
  SINGLE_DANCE_POLICY,
} from './dance';
import { parseDanceMoves } from './parser';
import type { DanceMove } from './types';

function naiveSimulate(moves: readonly DanceMove[], count: number, reps: number): string {
  let line = Array.from({ length: count }, (_, i) => String.fromCharCode(97 + i));
  for (let r = 0; r < reps; r += 1) {
    for (const move of moves) {
      if (move.kind === 'spin') {
        const shift = move.size % count;
        if (shift > 0) line = [...line.slice(count - shift), ...line.slice(0, count - shift)];
      } else if (move.kind === 'exchange') {
        const tmp = line[move.posA]!;
        line[move.posA] = line[move.posB]!;
        line[move.posB] = tmp;
      } else {
        const idxA = line.indexOf(String.fromCharCode(97 + move.nameA));
        const idxB = line.indexOf(String.fromCharCode(97 + move.nameB));
        const tmp = line[idxA]!;
        line[idxA] = line[idxB]!;
        line[idxB] = tmp;
      }
    }
  }
  return line.join('');
}

function cycleOracle(moves: readonly DanceMove[], count: number, reps: number): string {
  const seen = new Map<string, number>();
  const states: string[] = [];
  for (let k = 0; k <= reps; k += 1) {
    const s = naiveSimulate(moves, count, k);
    const first = seen.get(s);
    if (first !== undefined) {
      const period = k - first;
      return states[first + ((reps - first) % period)]!;
    }
    seen.set(s, k);
    states.push(s);
  }
  return states[reps]!;
}

describe('2017 Day 16 shared dance algebra', () => {
  it('matches the 5-dancer official example for 1 and 2 dances', () => {
    const moves = parseDanceMoves('s1,x3/4,pe/b');
    expect(runDances(moves, 5, 1)).toBe('baedc');
    expect(runDances(moves, 5, 2)).toBe('ceadb');
  });

  it('matches naive simulation across k = 0..25 for 5 and 16 dancers', () => {
    const moves5 = parseDanceMoves('s2,x0/4,pa/c,s0,x1/3,pd/b,s5');
    for (let k = 0; k <= 25; k += 1) {
      expect(runDances(moves5, 5, k)).toBe(naiveSimulate(moves5, 5, k));
    }
    const moves16 = parseDanceMoves('s5,x2/11,pa/p,s11,x15/0,pd/m,s16,x7/7,pf/f');
    for (let k = 0; k <= 25; k += 1) {
      expect(runDances(moves16, 16, k)).toBe(naiveSimulate(moves16, 16, k));
    }
  });

  it('matches 16-dancer example for 1 dance and 1_000_000_000 dances via cycle oracle', () => {
    const moves = parseDanceMoves('s1,x3/4,pe/b');
    expect(runDances(moves, 16, 1)).toBe('paedcbfghijklmno');
    expect(runDances(moves, 16, 1_000_000_000)).toBe(cycleOracle(moves, 16, 1_000_000_000));
  });

  it('handles K=0 identity and permutation composition/formatting invariants', () => {
    const moves = parseDanceMoves('s3,x1/4,pa/b');
    expect(runDances(moves, 6, 0)).toBe('abcdef');
    const compiled = compileDance(moves, 6);
    expect(powPerm(compiled.posPerm, 0)).toEqual(new Uint8Array([0, 1, 2, 3, 4, 5]));
    expect(() => composePerm(new Uint8Array([0, 1]), new Uint8Array([0]))).toThrow();
    expect(() => formatLineup(new Uint8Array([0, 1]), new Uint8Array([0]))).toThrow();
  });

  it('validates dancerCount, repetitions, and move bounds against dancerCount', () => {
    const valid = parseDanceMoves('s1,x0/1,pa/b');
    expect(() => compileDance(valid, 0)).toThrow(RangeError);
    expect(() => compileDance(valid, 27)).toThrow(RangeError);
    expect(() => compileDance(valid, 4.5)).toThrow(RangeError);
    expect(() => runDances(valid, 5, -1)).toThrow(RangeError);
    expect(() => runDances(valid, 5, 1.5)).toThrow(RangeError);

    expect(() => compileDance(parseDanceMoves('s6'), 5)).toThrow(RangeError);
    expect(() => compileDance(parseDanceMoves('x5/0'), 5)).toThrow(RangeError);
    expect(() => compileDance(parseDanceMoves('x0/5'), 5)).toThrow(RangeError);
    expect(() => compileDance(parseDanceMoves('pf/a'), 5)).toThrow(RangeError);
    expect(() => compileDance(parseDanceMoves('pa/f'), 5)).toThrow(RangeError);
  });

  it('traces single-dance and billion-dances policies with bounded maxSteps', () => {
    const singleSolver = new PromenadeSolver(SINGLE_DANCE_POLICY);
    const billionSolver = new PromenadeSolver(BILLION_DANCES_POLICY);
    const zeroSolver = new PromenadeSolver({ mode: 'billion-dances', repetitions: 0, dancerCount: 5 });

    expect(singleSolver.mode).toBe('single-dance');
    expect(billionSolver.mode).toBe('billion-dances');

    const moves = singleSolver.parse('s1,x3/4,pe/b');
    expect(singleSolver.solve(moves)).toBe('paedcbfghijklmno');
    expect(billionSolver.solve(moves)).toBe(cycleOracle(moves, 16, 1_000_000_000));

    const singleDefault = singleSolver.trace(moves);
    expect(singleDefault).toHaveLength(4);
    expect(singleDefault[0]!.step).toBe(0);
    expect(singleDefault[0]!.lineup).toBe('abcdefghijklmnop');
    expect(singleDefault[3]!.step).toBe(3);
    expect(singleDefault[3]!.lineup).toBe('paedcbfghijklmno');

    const singleCapped = singleSolver.trace(moves, { maxSteps: 2 });
    expect(singleCapped).toHaveLength(2);
    expect(singleCapped[0]!.step).toBe(0);
    expect(singleCapped[1]!.lineup).toBe('paedcbfghijklmno');

    const singleWithZeroSpin = singleSolver.trace(parseDanceMoves('s0,s16,x1/2,pa/b'), {});
    expect(singleWithZeroSpin[1]!.highlightIndices).toEqual([]);
    expect(singleWithZeroSpin[2]!.highlightIndices).toEqual([]);

    const billionDefault = billionSolver.trace(moves);
    expect(billionDefault).toHaveLength(31);
    expect(billionDefault[0]!.step).toBe(0);
    expect(billionDefault[30]!.step).toBe(1_000_000_000);
    expect(billionDefault[30]!.lineup).toBe(billionSolver.solve(moves));

    const billionCapped = billionSolver.trace(moves, { maxSteps: 4 });
    expect(billionCapped).toHaveLength(4);
    expect(billionCapped[3]!.lineup).toBe(billionSolver.solve(moves));

    const zeroFrames = zeroSolver.trace(moves);
    expect(zeroFrames).toHaveLength(1);
    expect(zeroFrames[0]!.lineup).toBe('abcde');
  });
});
