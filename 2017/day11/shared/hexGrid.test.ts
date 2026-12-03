import { describe, expect, it } from 'vitest';
import {
  FINAL_DISTANCE_POLICY,
  FURTHEST_DISTANCE_POLICY,
  HEX_DELTAS,
  HexEdSolver,
  hexDistance,
  traceHexWalk,
  walkHexPath,
} from './hexGrid';
import { parseHexPath } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type HexCoord, type HexDirection } from './types';

function bfsHexDistances(maxRadius: number): Map<string, number> {
  const distances = new Map<string, number>([['0,0', 0]]);
  const queue: HexCoord[] = [{ q: 0, r: 0 }];
  const dirs = Object.keys(HEX_DELTAS) as HexDirection[];
  for (let head = 0; head < queue.length; head += 1) {
    const cur = queue[head]!;
    const curDist = distances.get(`${cur.q},${cur.r}`)!;
    if (curDist >= maxRadius) continue;
    for (const dir of dirs) {
      const delta = HEX_DELTAS[dir];
      const next: HexCoord = { q: cur.q + delta.q, r: cur.r + delta.r };
      const key = `${next.q},${next.r}`;
      if (!distances.has(key)) {
        distances.set(key, curDist + 1);
        queue.push(next);
      }
    }
  }
  return distances;
}

describe('hexGrid', () => {
  it('matches an independent BFS shortest-path oracle across all coords within radius 4', () => {
    const oracle = bfsHexDistances(4);
    expect(oracle.size).toBe(1 + 3 * 4 * 5);
    for (const [key, expected] of oracle) {
      const [q, r] = key.split(',').map(Number);
      expect(hexDistance({ q: q!, r: r! })).toBe(expected);
    }
  });

  it('solves all four official Part 1 examples and tracks furthest distance', () => {
    expect(walkHexPath(parseHexPath('ne,ne,ne'))).toEqual({
      finalPos: { q: 3, r: -3 }, finalDistance: 3,
      furthestPos: { q: 3, r: -3 }, maxDistance: 3, stepCount: 3,
    });
    expect(walkHexPath(parseHexPath('ne,ne,sw,sw'))).toEqual({
      finalPos: { q: 0, r: 0 }, finalDistance: 0,
      furthestPos: { q: 2, r: -2 }, maxDistance: 2, stepCount: 4,
    });
    expect(walkHexPath(parseHexPath('ne,ne,s,s'))).toEqual({
      finalPos: { q: 2, r: 0 }, finalDistance: 2,
      furthestPos: { q: 2, r: -2 }, maxDistance: 2, stepCount: 4,
    });
    expect(walkHexPath(parseHexPath('se,sw,se,sw,sw'))).toEqual({
      finalPos: { q: -1, r: 3 }, finalDistance: 3,
      furthestPos: { q: -1, r: 3 }, maxDistance: 3, stepCount: 5,
    });
  });

  it('walks a full 6-direction loop back to origin while recording peak distance', () => {
    const res = walkHexPath(['n', 'ne', 'se', 's', 'sw', 'nw']);
    expect(res.finalPos).toEqual({ q: 0, r: 0 });
    expect(res.finalDistance).toBe(0);
    expect(res.maxDistance).toBe(2);
    expect(res.furthestPos).toEqual({ q: 1, r: -2 });
    expect(Object.isFrozen(res)).toBe(true);
    expect(Object.isFrozen(res.finalPos)).toBe(true);
    expect(Object.isFrozen(res.furthestPos)).toBe(true);
  });

  it('rejects empty direction lists in walkHexPath and traceHexWalk', () => {
    expect(() => walkHexPath([])).toThrow(/empty/i);
    expect(() => traceHexWalk([], FINAL_DISTANCE_POLICY, 10)).toThrow(/empty/i);
  });

  it('rejects invalid maxSteps in traceHexWalk', () => {
    const dirs = parseHexPath('n,ne');
    expect(() => traceHexWalk(dirs, FINAL_DISTANCE_POLICY, 0)).toThrow(RangeError);
    expect(() => traceHexWalk(dirs, FINAL_DISTANCE_POLICY, -2)).toThrow(RangeError);
    expect(() => traceHexWalk(dirs, FINAL_DISTANCE_POLICY, 1.5)).toThrow(RangeError);
  });

  it('produces unsampled and sampled traces for both policies', () => {
    const dirs = parseHexPath('ne,ne,sw,sw,se,s');
    const full = traceHexWalk(dirs, FURTHEST_DISTANCE_POLICY, 20);
    expect(full).toHaveLength(7);
    expect(full[0]!.executedSteps).toBe(0);
    expect(full[0]!.mode).toBe('furthest-distance');
    expect(full[6]!.distance).toBe(2);
    expect(full[6]!.maxDistance).toBe(2);
    expect(full[6]!.trail).toHaveLength(7);
    expect(full[6]!.summary).toContain('Peak distance 2');

    const sampled = traceHexWalk(dirs, FINAL_DISTANCE_POLICY, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.executedSteps).toBe(0);
    expect(sampled[3]!.executedSteps).toBe(6);
    expect(sampled[3]!.trail).toHaveLength(4);
    expect(sampled[3]!.summary).toContain('Current distance 2');

    const single = traceHexWalk(dirs, FINAL_DISTANCE_POLICY, 1);
    expect(single).toHaveLength(1);
    expect(single[0]!.executedSteps).toBe(6);
    expect(single[0]!.step).toBe(1);
    expect(single[0]!.totalSteps).toBe(1);
  });

  it('exposes HexEdSolver metadata, solve, and trace with optional maxSteps', () => {
    const p1 = new HexEdSolver(FINAL_DISTANCE_POLICY);
    const p2 = new HexEdSolver(FURTHEST_DISTANCE_POLICY);
    expect(p1.mode).toBe('final-distance');
    expect(p1.policyLabel).toBe('Final distance');
    expect(p2.mode).toBe('furthest-distance');
    expect(p2.policyLabel).toBe('Furthest distance');

    const parsed = p1.parse('ne,ne,sw,sw');
    expect(p1.solve(parsed)).toBe(0);
    expect(p2.solve(parsed)).toBe(2);
    expect(p1.trace(parsed)).toHaveLength(5);
    expect(p2.trace(parsed, {})).toHaveLength(5);
    expect(p2.trace(parsed, { maxSteps: 2 })).toHaveLength(2);
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(48);
  });
});
