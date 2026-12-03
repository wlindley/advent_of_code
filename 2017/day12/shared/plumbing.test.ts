import { describe, expect, it } from 'vitest';
import {
  analyzePipes,
  DigitalPlumberSolver,
  GROUP_ZERO_SIZE_POLICY,
  TOTAL_GROUPS_POLICY,
  tracePipes,
} from './plumbing';
import { parsePipeRecords } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type PipeRecord } from './types';

const EXAMPLE_INPUT = [
  '0 <-> 2',
  '1 <-> 1',
  '2 <-> 0, 3, 4',
  '3 <-> 2, 4',
  '4 <-> 2, 3, 6',
  '5 <-> 6',
  '6 <-> 4, 5',
].join('\n');

function bfsOracle(records: readonly PipeRecord[]): { groupZeroSize: number; totalGroups: number } {
  const adj = new Map<number, Set<number>>();
  for (const r of records) adj.set(r.id, new Set());
  for (const r of records) {
    for (const n of r.neighbors) {
      adj.get(r.id)!.add(n);
      adj.get(n)!.add(r.id);
    }
  }
  const visited = new Set<number>();
  let totalGroups = 0;
  let groupZeroSize = 0;
  for (const r of records) {
    if (visited.has(r.id)) continue;
    totalGroups += 1;
    const queue = [r.id];
    visited.add(r.id);
    let size = 0;
    for (let head = 0; head < queue.length; head += 1) {
      size += 1;
      for (const next of adj.get(queue[head]!)!) {
        if (!visited.has(next)) { visited.add(next); queue.push(next); }
      }
    }
    if (visited.has(0) && groupZeroSize === 0) groupZeroSize = size;
  }
  return { groupZeroSize, totalGroups };
}

function buildSeededGraph(nodeCount: number, seedInit: number): readonly PipeRecord[] {
  let state = seedInit >>> 0;
  const nextRand = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  const edges = Array.from({ length: nodeCount }, (_, i) => new Set<number>([i]));
  for (let u = 0; u < nodeCount; u += 1) {
    const degree = nextRand() % 3;
    for (let k = 0; k < degree; k += 1) {
      const v = nextRand() % nodeCount;
      edges[u]!.add(v);
      edges[v]!.add(u);
    }
  }
  return edges.map((set, id) => ({ id, neighbors: [...set] }));
}

describe('plumbing analysis and solvers', () => {
  it('analyzes the official example for group 0 size (6) and total groups (2)', () => {
    const records = parsePipeRecords(EXAMPLE_INPUT);
    const analysis = analyzePipes(records);
    expect(analysis.programCount).toBe(7);
    expect(analysis.groupZeroSize).toBe(6);
    expect(analysis.totalGroups).toBe(2);
    expect(analysis.topGroupSizes).toEqual([6, 1]);
    expect(analysis.mergeEdges.length).toBe(5);
    expect(Object.isFrozen(analysis)).toBe(true);
    expect(Object.isFrozen(analysis.mergeEdges)).toBe(true);
    expect(Object.isFrozen(analysis.topGroupSizes)).toBe(true);
  });

  it('handles an isolated self-loop program 0 <-> 0', () => {
    const records = parsePipeRecords('0 <-> 0');
    const analysis = analyzePipes(records);
    expect(analysis.mergeEdges).toEqual([]);
    expect(analysis.groupZeroSize).toBe(1);
    expect(analysis.totalGroups).toBe(1);
    expect(analysis.topGroupSizes).toEqual([1]);
  });

  it('caps topGroupSizes to at most 16 descending group sizes', () => {
    const records: PipeRecord[] = Array.from({ length: 20 }, (_, id) => ({ id, neighbors: [id] }));
    const analysis = analyzePipes(records);
    expect(analysis.totalGroups).toBe(20);
    expect(analysis.topGroupSizes).toHaveLength(16);
  });

  it('rejects empty records, missing program 0, duplicate IDs, and unknown neighbors', () => {
    expect(() => analyzePipes([])).toThrow(/empty/i);
    expect(() => analyzePipes([{ id: 1, neighbors: [1] }])).toThrow(/program id 0/i);
    expect(() => analyzePipes([{ id: 0, neighbors: [0] }, { id: 0, neighbors: [0] }])).toThrow(/duplicate/i);
    expect(() => analyzePipes([{ id: 0, neighbors: [99] }])).toThrow(/unknown neighbor/i);
  });

  it('matches a BFS oracle on a 25-node seeded random graph', () => {
    const records = buildSeededGraph(25, 201712);
    const analysis = analyzePipes(records);
    const expected = bfsOracle(records);
    expect(analysis.groupZeroSize).toBe(expected.groupZeroSize);
    expect(analysis.totalGroups).toBe(expected.totalGroups);
  });

  it('traces with sampling (maxSteps = 1, 4, omitted, invalid) for both policies', () => {
    const records = parsePipeRecords(EXAMPLE_INPUT);

    const singleFrame = tracePipes(records, GROUP_ZERO_SIZE_POLICY, 1);
    expect(singleFrame).toHaveLength(1);
    expect(singleFrame[0]!.mergedCount).toBe(5);
    expect(singleFrame[0]!.groupZeroSize).toBe(6);
    expect(singleFrame[0]!.lastMerge).not.toBeNull();
    expect(singleFrame[0]!.summary).toContain('Group 0 size 6');

    const sampled = tracePipes(records, TOTAL_GROUPS_POLICY, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.mergedCount).toBe(0);
    expect(sampled[0]!.lastMerge).toBeNull();
    expect(sampled[0]!.groupCount).toBe(7);
    expect(sampled[0]!.summary).toContain('Initial state');
    expect(sampled[3]!.mergedCount).toBe(5);
    expect(sampled[3]!.groupCount).toBe(2);
    expect(sampled[3]!.summary).toContain('Total groups 2');

    expect(() => tracePipes(records, GROUP_ZERO_SIZE_POLICY, 0)).toThrow(RangeError);

    const part1Solver = new DigitalPlumberSolver(GROUP_ZERO_SIZE_POLICY);
    const part2Solver = new DigitalPlumberSolver(TOTAL_GROUPS_POLICY);
    expect(part1Solver.mode).toBe('group-zero-size');
    expect(part1Solver.policyLabel).toBe('Group 0 size');
    expect(part2Solver.mode).toBe('total-groups');
    expect(part2Solver.policyLabel).toBe('Total groups');

    const parsed = part1Solver.parse(EXAMPLE_INPUT);
    expect(part1Solver.solve(parsed)).toBe(6);
    expect(part2Solver.solve(parsed)).toBe(2);
    expect(part1Solver.trace(parsed)).toHaveLength(6);
    expect(part2Solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS })).toHaveLength(6);
    expect(part2Solver.trace(parsed, { maxSteps: 3 })).toHaveLength(3);
  });
});
