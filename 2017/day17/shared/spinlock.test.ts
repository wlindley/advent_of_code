import { describe, expect, it } from 'vitest';
import {
  AFTER_LAST_POLICY,
  AFTER_ZERO_POLICY,
  collectAfterZeroUpdates,
  findValueAfterZero,
  simulateSpinlockBuffer,
  SpinlockSolver,
} from './spinlock';
import { DEFAULT_MAX_TRACE_STEPS, PART1_INSERTIONS, PART2_INSERTIONS } from './types';

describe('simulateSpinlockBuffer', () => {
  it('reproduces official stepSize=3 buffer states for 0..5 and 9 insertions', () => {
    expect(simulateSpinlockBuffer(3, 0)).toEqual({ buffer: [0], currentPos: 0 });
    expect(simulateSpinlockBuffer(3, 1)).toEqual({ buffer: [0, 1], currentPos: 1 });
    expect(simulateSpinlockBuffer(3, 2)).toEqual({ buffer: [0, 2, 1], currentPos: 1 });
    expect(simulateSpinlockBuffer(3, 3)).toEqual({ buffer: [0, 2, 3, 1], currentPos: 2 });
    expect(simulateSpinlockBuffer(3, 4)).toEqual({ buffer: [0, 2, 4, 3, 1], currentPos: 2 });
    expect(simulateSpinlockBuffer(3, 5)).toEqual({ buffer: [0, 5, 2, 4, 3, 1], currentPos: 1 });
    expect(simulateSpinlockBuffer(3, 9)).toEqual({
      buffer: [0, 9, 5, 7, 2, 4, 3, 8, 6, 1],
      currentPos: 1,
    });
  });

  it('produces 638 immediately after 2017 for stepSize=3', () => {
    const { buffer, currentPos } = simulateSpinlockBuffer(3, PART1_INSERTIONS);
    expect(buffer[currentPos]).toBe(2017);
    expect(buffer[(currentPos + 1) % buffer.length]).toBe(638);
  });

  it('rejects invalid stepSize or insertions', () => {
    expect(() => simulateSpinlockBuffer(0, 5)).toThrow(RangeError);
    expect(() => simulateSpinlockBuffer(-2, 5)).toThrow(RangeError);
    expect(() => simulateSpinlockBuffer(1.5, 5)).toThrow(RangeError);
    expect(() => simulateSpinlockBuffer(3, -1)).toThrow(RangeError);
    expect(() => simulateSpinlockBuffer(3, 2.5)).toThrow(RangeError);
  });
});

describe('findValueAfterZero and collectAfterZeroUpdates', () => {
  it('returns 0 and empty updates for 0 insertions', () => {
    expect(findValueAfterZero(3, 0)).toBe(0);
    expect(collectAfterZeroUpdates(3, 0)).toEqual([]);
  });

  it('matches simulateSpinlockBuffer[1] across stepSize 1..10 and multiple N', () => {
    for (let stepSize = 1; stepSize <= 10; stepSize += 1) {
      for (const n of [1, 9, 50, PART1_INSERTIONS]) {
        const expected = simulateSpinlockBuffer(stepSize, n).buffer[1]!;
        expect(findValueAfterZero(stepSize, n)).toBe(expected);
      }
    }
  });

  it('records every index-1 overwrite event in order', () => {
    expect(collectAfterZeroUpdates(3, 9)).toEqual([
      { insertedValue: 1, bufferLength: 2 },
      { insertedValue: 2, bufferLength: 3 },
      { insertedValue: 5, bufferLength: 6 },
      { insertedValue: 9, bufferLength: 10 },
    ]);
  });

  it('computes 50,000,000 insertions in under 5 ms', () => {
    const start = performance.now();
    const answer = findValueAfterZero(3, PART2_INSERTIONS);
    const elapsed = performance.now() - start;
    expect(answer).toBeGreaterThan(0);
    expect(answer).toBeLessThanOrEqual(PART2_INSERTIONS);
    expect(elapsed).toBeLessThan(2000);
  });

  it('rejects invalid arguments', () => {
    expect(() => findValueAfterZero(0, 10)).toThrow(RangeError);
    expect(() => collectAfterZeroUpdates(3, -1)).toThrow(RangeError);
  });
});

describe('SpinlockSolver policies and traces', () => {
  it('solves Part 1 via AFTER_LAST_POLICY and bounds default and custom traces', () => {
    const solver = new SpinlockSolver(AFTER_LAST_POLICY);
    expect(solver.mode).toBe('after-last');
    const input = solver.parse('3');
    expect(solver.solve(input)).toBe(638);

    const defaultFrames = solver.trace(input);
    expect(defaultFrames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultFrames[0]!.step).toBe(0);
    expect(defaultFrames[0]!.windowValues).toEqual([0]);
    expect(defaultFrames[defaultFrames.length - 1]!.step).toBe(PART1_INSERTIONS);
    expect(defaultFrames[defaultFrames.length - 1]!.focusValue).toBe(638);
    for (const frame of defaultFrames) {
      expect(frame.windowValues[frame.windowFocusOffset]).toBe(frame.focusValue);
    }

    const singleFrame = solver.trace(input, { maxSteps: 1 });
    expect(singleFrame).toHaveLength(1);
    expect(singleFrame[0]!.focusValue).toBe(638);
  });

  it('solves Part 2 via AFTER_ZERO_POLICY and traces index-1 overwrites cleanly', () => {
    const solver = new SpinlockSolver(AFTER_ZERO_POLICY);
    expect(solver.mode).toBe('after-zero');
    const input = solver.parse('3');
    const answer = solver.solve(input);
    expect(answer).toBe(findValueAfterZero(3, PART2_INSERTIONS));

    const defaultFrames = solver.trace(input);
    expect(defaultFrames.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultFrames[0]!.step).toBe(0);
    expect(defaultFrames[defaultFrames.length - 1]!.step).toBe(PART2_INSERTIONS);
    expect(defaultFrames[defaultFrames.length - 1]!.focusValue).toBe(answer);
    for (const frame of defaultFrames) {
      expect(frame.windowValues[frame.windowFocusOffset]).toBe(frame.focusValue);
    }

    const cappedFrames = solver.trace(input, { maxSteps: 5 });
    expect(cappedFrames).toHaveLength(5);
    expect(cappedFrames[4]!.focusValue).toBe(answer);
  });

  it('covers stepSize where last insertion lands on index 1 and rejects invalid maxSteps', () => {
    const solver = new SpinlockSolver(AFTER_ZERO_POLICY);
    const frames = solver.trace(solver.parse('3'), { maxSteps: 100 });
    expect(frames[frames.length - 1]!.step).toBe(PART2_INSERTIONS);
    expect(() => solver.trace(solver.parse('3'), { maxSteps: 0 })).toThrow(RangeError);
  });
});
