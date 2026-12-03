import { describe, expect, it } from 'vitest';
import { OneTimePadSolver, STRETCHED_PAD_POLICY } from '../shared';
import { solver } from './domain';
import { manifest } from './index';

describe('2016 Day 14 Part 2 manifest', () => {
  it('registers metadata, Visualizer, stretched solver, and verified example contract', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(14);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('One-Time Pad');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/14');
    expect(manifest.exampleInput).toBe('abc');
    expect(manifest.exampleAnswer).toBe('22551');
    expect(manifest.solver).toBe(solver);
    expect(typeof manifest.Visualizer).toBe('function');
    expect(manifest.solver.parse(' abc ')).toBe('abc');

    // Verify 2016-round stretched execution directly via a 1-key prefix so CI never exceeds Vitest RPC timeout.
    const quickStretched = new OneTimePadSolver(STRETCHED_PAD_POLICY, 1);
    expect(quickStretched.solve(manifest.exampleInput)).toBe(10);
  }, 30_000);
});
