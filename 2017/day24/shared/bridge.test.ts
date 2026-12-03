import { describe, expect, it } from 'vitest';
import {
  ElectromagneticMoatSolver,
  LONGEST_STRONGEST_POLICY,
  STRONGEST_BRIDGE_POLICY,
  searchOptimalBridge,
  type BridgeObjectivePolicy,
} from './bridge';
import { parseBridgeComponents } from './parser';
import type { BridgeComponent } from './types';

const EXAMPLE = ['0/2', '2/2', '2/3', '3/4', '3/5', '0/1', '10/1', '9/10'].join('\n');

function naiveOracle(
  components: readonly BridgeComponent[],
  policy: BridgeObjectivePolicy,
): { strength: number; length: number } {
  const used = new Uint8Array(components.length);
  let bestStrength = 0;
  let bestLength = 0;

  function dfs(port: number, length: number, strength: number): void {
    if (policy.isBetter(length, strength, bestLength, bestStrength)) {
      bestLength = length;
      bestStrength = strength;
    }
    for (const c of components) {
      if (used[c.id] === 1) continue;
      if (c.portA !== port && c.portB !== port) continue;
      used[c.id] = 1;
      const nextPort = c.portA === port ? c.portB : c.portA;
      dfs(nextPort, length + 1, strength + c.portA + c.portB);
      used[c.id] = 0;
    }
  }
  dfs(0, 0, 0);
  return { strength: bestStrength, length: bestLength };
}

describe('searchOptimalBridge & policies', () => {
  it('solves the official 8-component example for Part 1 (31) and Part 2 (19)', () => {
    const components = parseBridgeComponents(EXAMPLE);
    const part1 = searchOptimalBridge(components, STRONGEST_BRIDGE_POLICY);
    expect(part1.bestStrength).toBe(31);
    expect(part1.bestLength).toBe(3);
    expect(part1.bestPath.map((s) => `${s.fromPort}/${s.toPort}`)).toEqual(['0/1', '1/10', '10/9']);

    const part2 = searchOptimalBridge(components, LONGEST_STRONGEST_POLICY);
    expect(part2.bestStrength).toBe(19);
    expect(part2.bestLength).toBe(4);
    expect(part2.bestPath.map((s) => `${s.fromPort}/${s.toPort}`)).toEqual(['0/2', '2/2', '2/3', '3/5']);
  });

  it('matches naive DFS oracle across self-loops, cycles, duplicates, ties, and disconnected graphs', () => {
    const cases = [
      EXAMPLE,
      '0/0',
      '0/0\n0/2',
      '0/2\n2/2\n2/2\n2/3',
      '0/1\n1/1\n1/2\n2/1\n1/5',
      '0/2\n2/3\n2/3\n3/4',
      '0/1\n1/4\n7/8\n8/9',
      '1/2\n2/3',
      '0/1\n1/5\n0/2\n2/9',
      '0/5\n0/2\n2/3\n0/3\n2/1',
    ];
    for (const raw of cases) {
      const components = parseBridgeComponents(raw);
      for (const policy of [STRONGEST_BRIDGE_POLICY, LONGEST_STRONGEST_POLICY]) {
        const fast = searchOptimalBridge(components, policy);
        const oracle = naiveOracle(components, policy);
        expect(fast.bestStrength).toBe(oracle.strength);
        expect(fast.bestLength).toBe(oracle.length);
      }
    }
  });
});

describe('ElectromagneticMoatSolver', () => {
  it('exposes mode, parse, solve, and bounded trace options for both policies', () => {
    const p1 = new ElectromagneticMoatSolver(STRONGEST_BRIDGE_POLICY);
    const p2 = new ElectromagneticMoatSolver(LONGEST_STRONGEST_POLICY);
    const parsed = p1.parse(EXAMPLE);

    expect(p1.mode).toBe('strongest');
    expect(p2.mode).toBe('longest');
    expect(p1.solve(parsed)).toBe(31);
    expect(p2.solve(parsed)).toBe(19);

    const defaultFrames = p1.trace(parsed);
    expect(defaultFrames[0]!.step).toBe(0);
    expect(defaultFrames[0]!.length).toBe(0);
    expect(defaultFrames.at(-1)!.strength).toBe(31);
    expect(defaultFrames.at(-1)!.summary).toContain('Strongest bridge');

    const sampled = p2.trace(parsed, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.mode).toBe('longest');
    expect(sampled[1]!.strength).toBe(19);
    expect(sampled[1]!.summary).toContain('Longest bridge');

    const single = p1.trace(parsed, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.strength).toBe(31);

    const noZero = p1.trace(p1.parse('1/2\n2/3'));
    expect(noZero).toHaveLength(1);
    expect(noZero[0]!.strength).toBe(0);
    expect(noZero[0]!.length).toBe(0);

    expect(() => p1.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
  });
});
