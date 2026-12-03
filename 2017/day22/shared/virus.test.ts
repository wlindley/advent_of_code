import { describe, expect, it } from 'vitest';
import { parseVirusGrid } from './parser';
import {
  DEFAULT_INITIAL_SIDE,
  DEFAULT_MAX_TRACE_STEPS,
  MAX_TRACE_VIEWPORT,
  PART1_BURSTS,
  PART2_BURSTS,
} from './types';
import {
  CLASSIC_VIRUS_POLICY,
  EVOLVED_VIRUS_POLICY,
  SporificaSolver,
  simulateVirus,
} from './virus';

const OFFICIAL_EXAMPLE = '..#\n#..\n...';

describe('simulateVirus', () => {
  it('matches official classic Part 1 example counts', () => {
    const grid = parseVirusGrid(OFFICIAL_EXAMPLE);
    expect(simulateVirus(grid, 0, 2, DEFAULT_INITIAL_SIDE)).toBe(0);
    expect(simulateVirus(grid, 7, 2, DEFAULT_INITIAL_SIDE)).toBe(5);
    expect(simulateVirus(grid, 70, 2, DEFAULT_INITIAL_SIDE)).toBe(41);
    expect(simulateVirus(grid, PART1_BURSTS, 2, DEFAULT_INITIAL_SIDE)).toBe(5587);
  });

  it('matches official evolved Part 2 example counts within fast runtime', () => {
    const grid = parseVirusGrid(OFFICIAL_EXAMPLE);
    expect(simulateVirus(grid, 100, 1, DEFAULT_INITIAL_SIDE)).toBe(26);
    expect(simulateVirus(grid, PART2_BURSTS, 1, DEFAULT_INITIAL_SIDE)).toBe(2511944);
  });

  it('grows grid dynamically from initialSide=4 and matches initialSide=512 across all directions', () => {
    const grid = parseVirusGrid(OFFICIAL_EXAMPLE);
    expect(simulateVirus(grid, PART1_BURSTS, 2, 4)).toBe(5587);
    expect(simulateVirus(grid, 500, 1, 4)).toBe(simulateVirus(grid, 500, 1, DEFAULT_INITIAL_SIDE));

    const largerGrid = parseVirusGrid('.....\n..#..\n.#...\n.....\n.....');
    expect(simulateVirus(largerGrid, 200, 2, 4)).toBe(
      simulateVirus(largerGrid, 200, 2, DEFAULT_INITIAL_SIDE),
    );
  });

  it('rejects invalid bursts and initialSide parameters', () => {
    const grid = parseVirusGrid(OFFICIAL_EXAMPLE);
    expect(() => simulateVirus(grid, -1, 2, DEFAULT_INITIAL_SIDE)).toThrow(RangeError);
    expect(() => simulateVirus(grid, 1.5, 2, DEFAULT_INITIAL_SIDE)).toThrow(RangeError);
    expect(() => simulateVirus(grid, 10, 2, 2)).toThrow(RangeError);
    expect(() => simulateVirus(grid, 10, 2, 5)).toThrow(RangeError);
    expect(() => simulateVirus(grid, 10, 2, 4.5)).toThrow(RangeError);
  });
});

describe('SporificaSolver', () => {
  it('solves classic Part 1 and produces bounded default trace frames', () => {
    const solver = new SporificaSolver(CLASSIC_VIRUS_POLICY);
    expect(solver.mode).toBe('classic');
    const parsed = solver.parse(OFFICIAL_EXAMPLE);
    expect(solver.solve(parsed)).toBe(5587);

    const frames = solver.trace(parsed);
    expect(frames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(frames[0]!.burst).toBe(0);
    expect(frames[0]!.infectionsSoFar).toBe(0);
    expect(frames[0]!.mode).toBe('classic');
    const last = frames[frames.length - 1]!;
    expect(last.burst).toBe(PART1_BURSTS);
    expect(last.infectionsSoFar).toBe(5587);
    expect(last.viewSide).toBeLessThanOrEqual(MAX_TRACE_VIEWPORT);
    expect(last.viewCells.length).toBe(last.viewSide * last.viewSide);
  });

  it('supports custom maxSteps, maxSteps=1, and evolved Part 2 policy traces', () => {
    const classic = new SporificaSolver(CLASSIC_VIRUS_POLICY);
    const evolved = new SporificaSolver(EVOLVED_VIRUS_POLICY);
    expect(evolved.mode).toBe('evolved');
    const parsed = evolved.parse(OFFICIAL_EXAMPLE);

    const single = classic.trace(parsed, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.burst).toBe(PART1_BURSTS);
    expect(single[0]!.infectionsSoFar).toBe(5587);
    expect(single[0]!.viewSide).toBeLessThanOrEqual(MAX_TRACE_VIEWPORT);

    const sampled = evolved.trace(parsed, { maxSteps: 5 });
    expect(sampled).toHaveLength(5);
    expect(sampled[0]!.burst).toBe(0);
    expect(sampled[4]!.burst).toBe(PART2_BURSTS);
    expect(sampled[4]!.infectionsSoFar).toBe(2511944);
    expect(sampled[4]!.viewSide).toBe(MAX_TRACE_VIEWPORT);

    expect(() => evolved.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => evolved.trace(parsed, { maxSteps: -1 })).toThrow(RangeError);
  });
});
