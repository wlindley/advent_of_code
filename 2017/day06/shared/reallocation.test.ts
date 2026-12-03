import { describe, expect, it } from 'vitest';
import {
  CYCLES_TO_REPEAT_POLICY,
  detectReallocationCycle,
  findRichestBank,
  LOOP_LENGTH_POLICY,
  MemoryReallocationSolver,
  redistributeOnce,
  traceReallocation,
} from './reallocation';

describe('findRichestBank & redistributeOnce', () => {
  it('picks the lowest index when maximum bank counts tie', () => {
    expect(findRichestBank([3, 3, 0])).toBe(0);
    expect(findRichestBank([0, 2, 7, 0])).toBe(2);
    const step = redistributeOnce([3, 3, 0]);
    expect(step).toEqual({ next: [1, 4, 1], sourceBank: 0, blocks: 3 });
    expect(Object.isFrozen(step)).toBe(true);
    expect(Object.isFrozen(step.next)).toBe(true);
  });

  it('handles zero-block banks without modifying counts', () => {
    expect(redistributeOnce([0, 0, 0])).toEqual({ next: [0, 0, 0], sourceBank: 0, blocks: 0 });
  });

  it('distributes very large block counts in O(N) matching 1-by-1 semantics', () => {
    expect(redistributeOnce([1_000_000_000, 0])).toEqual({
      next: [500_000_000, 500_000_000],
      sourceBank: 0,
      blocks: 1_000_000_000,
    });
    expect(redistributeOnce([1_000_000_001, 0])).toEqual({
      next: [500_000_000, 500_000_001],
      sourceBank: 0,
      blocks: 1_000_000_001,
    });
  });

  it('rejects empty bank lists', () => {
    expect(() => findRichestBank([])).toThrow();
    expect(() => redistributeOnce([])).toThrow();
    expect(() => detectReallocationCycle([])).toThrow();
  });
});

describe('detectReallocationCycle', () => {
  it('solves the official example 0 2 7 0 for both cycle count and loop length', () => {
    const result = detectReallocationCycle([0, 2, 7, 0]);
    expect(result).toEqual({
      cyclesToRepeat: 5,
      firstSeenCycle: 1,
      loopLength: 4,
      repeatedState: [2, 4, 1, 2],
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.repeatedState)).toBe(true);
  });

  it('detects immediate repeat on all-zero banks', () => {
    expect(detectReallocationCycle([0, 0, 0])).toEqual({
      cyclesToRepeat: 1,
      firstSeenCycle: 0,
      loopLength: 1,
      repeatedState: [0, 0, 0],
    });
  });
});

describe('traceReallocation & MemoryReallocationSolver', () => {
  it('emits full trace frames for both policies and marks repeated state', () => {
    const frames = traceReallocation([0, 2, 7, 0], CYCLES_TO_REPEAT_POLICY, 48);
    expect(frames).toHaveLength(6);
    expect(frames[0]!.sourceBank).toBeNull();
    expect(frames[0]!.isRepeat).toBe(false);
    expect(frames[1]!.sourceBank).toBe(2);
    expect(frames[1]!.redistributedBlocks).toBe(7);
    expect(frames[5]!.isRepeat).toBe(true);
    expect(frames[5]!.firstSeenCycle).toBe(1);
    expect(frames[5]!.loopLength).toBe(4);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(Object.isFrozen(frames[0])).toBe(true);
  });

  it('bounds trace frames via sampleTraceIndices including maxSteps = 1 and 4', () => {
    const single = traceReallocation([0, 2, 7, 0], LOOP_LENGTH_POLICY, 1);
    expect(single).toHaveLength(1);
    expect(single[0]!.cycle).toBe(5);
    expect(single[0]!.isRepeat).toBe(true);

    const sampled = traceReallocation([0, 2, 7, 0], LOOP_LENGTH_POLICY, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled.map((f) => f.cycle)).toEqual([0, 2, 3, 5]);
    expect(() => traceReallocation([0, 2, 7, 0], CYCLES_TO_REPEAT_POLICY, 0)).toThrow(RangeError);
  });

  it('exposes solver metadata, parse, solve, and trace with default/explicit options', () => {
    const p1 = new MemoryReallocationSolver(CYCLES_TO_REPEAT_POLICY);
    const p2 = new MemoryReallocationSolver(LOOP_LENGTH_POLICY);
    expect(p1.mode).toBe('cycles-to-repeat');
    expect(p1.policyLabel).toBe('Cycles to Repeat');
    expect(p2.mode).toBe('loop-length');
    expect(p2.policyLabel).toBe('Loop Length');

    const banks = p1.parse('0 2 7 0');
    expect(p1.solve(banks)).toBe(5);
    expect(p2.solve(banks)).toBe(4);
    expect(p1.trace(banks)).toHaveLength(6);
    expect(p1.trace(banks, {})).toHaveLength(6);
    expect(p2.trace(banks, { maxSteps: 3 })).toHaveLength(3);
    expect(() => p1.solve([])).toThrow();
    expect(() => p1.trace([])).toThrow();
  });
});
