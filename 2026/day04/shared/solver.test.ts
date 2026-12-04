import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { BarcodePeriodSolver } from './index';

const SAMPLE_INPUT = [
  'rgbrgbrgbr',
  '?rv',
  'o??v???y',
  '??bg?v??',
  '??b?????',
  '???',
].join('\n');

describe('BarcodePeriodSolver', () => {
  it('solves the 6-line AoC example as 16 via solve and executeSolver', () => {
    const solver = new BarcodePeriodSolver();
    expect(solver.solve(SAMPLE_INPUT)).toBe('16');
    const execution = executeSolver(solver, SAMPLE_INPUT);
    expect(execution.answer).toBe('16');
  });

  it('produces full trace steps with exact cumulative instruction counts', () => {
    const solver = new BarcodePeriodSolver();
    const steps = solver.trace(SAMPLE_INPUT);

    expect(steps).toHaveLength(6);
    expect(steps.map((s) => s.stepIndex)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(steps.map((s) => s.barcodeIndex)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(steps.map((s) => s.cumulativeInstructions)).toEqual([3, 5, 10, 14, 15, 16]);
    expect(steps[0]?.totalBarcodes).toBe(6);
    expect(steps[0]?.result.minPeriod).toBe(3);
  });

  it('bounds trace steps via maxSteps while preserving cumulative totals', () => {
    const solver = new BarcodePeriodSolver();
    const sampled = solver.trace(SAMPLE_INPUT, { maxSteps: 3 });

    expect(sampled).toHaveLength(3);
    expect(sampled.map((s) => s.stepIndex)).toEqual([0, 1, 2]);
    expect(sampled.map((s) => s.barcodeIndex)).toEqual([0, 3, 5]);
    expect(sampled.map((s) => s.cumulativeInstructions)).toEqual([3, 14, 16]);

    const finalOnly = solver.trace(SAMPLE_INPUT, { maxSteps: 1 });
    expect(finalOnly).toHaveLength(1);
    expect(finalOnly[0]?.barcodeIndex).toBe(5);
    expect(finalOnly[0]?.cumulativeInstructions).toBe(16);
  });

  it('rejects invalid maxSteps values', () => {
    const solver = new BarcodePeriodSolver();
    expect(() => solver.trace(SAMPLE_INPUT, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(SAMPLE_INPUT, { maxSteps: -2 })).toThrow(RangeError);
    expect(() => solver.trace(SAMPLE_INPUT, { maxSteps: 2.5 })).toThrow(RangeError);
  });
});
