import { describe, expect, it } from 'vitest';
import {
  INCREMENT_ALWAYS_POLICY,
  STRANGER_OFFSET_POLICY,
  TrampolineMazeSolver,
} from './trampoline';
import { MAX_LOCAL_WINDOW } from './types';

describe('TrampolineMazeSolver & policies', () => {
  it('solves the official Part 1 example in 5 steps without mutating input', () => {
    const solver = new TrampolineMazeSolver(INCREMENT_ALWAYS_POLICY);
    const parsed = solver.parse('0\n3\n0\n1\n-3');
    expect(solver.mode).toBe('increment-always');
    expect(solver.policyLabel).toBe('Always +1');
    expect(solver.solve(parsed)).toBe(5);
    expect(solver.solve(parsed)).toBe(5);
    expect(parsed).toEqual([0, 3, 0, 1, -3]);
  });

  it('solves the official Part 2 example in 10 steps', () => {
    const solver = new TrampolineMazeSolver(STRANGER_OFFSET_POLICY);
    expect(solver.mode).toBe('stranger-offset');
    expect(solver.policyLabel).toBe('Stranger -1 if >= 3 else +1');
    expect(solver.solve([0, 3, 0, 1, -3])).toBe(10);
  });

  it('handles negative-exit tapes jumping below index 0', () => {
    const solver = new TrampolineMazeSolver(INCREMENT_ALWAYS_POLICY);
    expect(solver.solve([-1])).toBe(1);
    const frames = solver.trace([-1]);
    expect(frames).toHaveLength(2);
    expect(frames[1]!.exited).toBe(true);
    expect(frames[1]!.pc).toBe(-1);
    expect(frames[1]!.maxPcReached).toBe(0);
    expect(frames[1]!.windowOffsets).toEqual([0]);
  });

  it('rejects empty offset arrays in solve and trace', () => {
    const solver = new TrampolineMazeSolver(INCREMENT_ALWAYS_POLICY);
    expect(() => solver.solve([])).toThrow();
    expect(() => solver.trace([])).toThrow();
  });

  it('produces full frozen trace frames when options or maxSteps are omitted', () => {
    const part1 = new TrampolineMazeSolver(INCREMENT_ALWAYS_POLICY);
    const part2 = new TrampolineMazeSolver(STRANGER_OFFSET_POLICY);

    const p1Frames = part1.trace([0, 3, 0, 1, -3]);
    expect(p1Frames).toHaveLength(6);
    expect(Object.isFrozen(p1Frames)).toBe(true);
    expect(Object.isFrozen(p1Frames[0])).toBe(true);
    expect(Object.isFrozen(p1Frames[0]!.windowOffsets)).toBe(true);
    expect(p1Frames[0]!.executedSteps).toBe(0);
    expect(p1Frames[0]!.exited).toBe(false);
    expect(p1Frames[5]!.executedSteps).toBe(5);
    expect(p1Frames[5]!.exited).toBe(true);
    expect(p1Frames[5]!.maxPcReached).toBe(4);

    const p2Frames = part2.trace([0, 3, 0, 1, -3], {});
    expect(p2Frames).toHaveLength(11);
    expect(p2Frames[10]!.executedSteps).toBe(10);
    expect(p2Frames[10]!.windowOffsets).toEqual([2, 3, 2, 3, -1]);
  });

  it('samples trace frames for maxSteps = 1 and maxSteps = 4', () => {
    const solver = new TrampolineMazeSolver(INCREMENT_ALWAYS_POLICY);
    const single = solver.trace([0, 3, 0, 1, -3], { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.executedSteps).toBe(5);
    expect(single[0]!.exited).toBe(true);

    const sampled = solver.trace([0, 3, 0, 1, -3], { maxSteps: 4 });
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.executedSteps).toBe(0);
    expect(sampled[3]!.executedSteps).toBe(5);
    expect(sampled[3]!.exited).toBe(true);
  });

  it('clamps local window across tapes larger than MAX_LOCAL_WINDOW', () => {
    const solver = new TrampolineMazeSolver(INCREMENT_ALWAYS_POLICY);
    const tape = Array.from({ length: 30 }, () => 1);
    const frames = solver.trace(tape, { maxSteps: 31 });
    expect(frames).toHaveLength(31);
    expect(frames[0]!.windowStart).toBe(0);
    expect(frames[0]!.windowOffsets).toHaveLength(MAX_LOCAL_WINDOW);
    expect(frames[15]!.windowStart).toBe(5);
    expect(frames[15]!.windowOffsets).toHaveLength(MAX_LOCAL_WINDOW);
    expect(frames[30]!.windowStart).toBe(30 - MAX_LOCAL_WINDOW);
    expect(frames[30]!.exited).toBe(true);
  });

  it('rejects invalid maxSteps values', () => {
    const solver = new TrampolineMazeSolver(INCREMENT_ALWAYS_POLICY);
    expect(() => solver.trace([0], { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace([0], { maxSteps: -2 })).toThrow(RangeError);
    expect(() => solver.trace([0], { maxSteps: 1.5 })).toThrow(RangeError);
  });
});
