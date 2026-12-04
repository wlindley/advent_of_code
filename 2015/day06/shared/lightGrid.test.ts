import { describe, expect, it } from 'vitest';
import {
  BINARY_LIGHT_POLICY,
  BRIGHTNESS_LIGHT_POLICY,
  downsampleGrid,
  LightGridSolver,
} from './lightGrid';
import { GRID_SIZE } from './types';

describe('LightGridSolver and policies', () => {
  it('solves official Part 1 binary examples on 1000x1000 grid', () => {
    const solver = new LightGridSolver(BINARY_LIGHT_POLICY, GRID_SIZE);
    expect(solver.policy.id).toBe('binary');
    expect(solver.solve(solver.parse('turn on 0,0 through 999,999'))).toBe('1000000');

    const threeStep = [
      'turn on 0,0 through 999,999',
      'toggle 0,0 through 999,0',
      'turn off 499,499 through 500,500',
    ].join('\n');
    expect(solver.solve(solver.parse(threeStep))).toBe('998996');
  });

  it('solves official Part 2 brightness examples on 1000x1000 grid', () => {
    const solver = new LightGridSolver(BRIGHTNESS_LIGHT_POLICY, GRID_SIZE);
    expect(solver.policy.id).toBe('brightness');
    expect(solver.solve(solver.parse('turn on 0,0 through 0,0'))).toBe('1');
    expect(solver.solve(solver.parse('toggle 0,0 through 999,999'))).toBe('2000000');
  });

  it('handles binary toggle round-trips and off-on-zero', () => {
    const solver = new LightGridSolver(BINARY_LIGHT_POLICY, 10);
    const raw = [
      'turn off 0,0 through 1,1',
      'toggle 0,0 through 2,2',
      'toggle 0,0 through 1,1',
    ].join('\n');
    expect(solver.solve(solver.parse(raw))).toBe('5');
  });

  it('clamps brightness at 0 on turn off and accumulates +1/+2', () => {
    const solver = new LightGridSolver(BRIGHTNESS_LIGHT_POLICY, 10);
    const raw = [
      'turn off 0,0 through 1,1',
      'turn on 0,0 through 1,1',
      'toggle 0,0 through 0,0',
      'turn off 0,0 through 1,1',
    ].join('\n');
    // After turn off: 0. After turn on 2x2: [1,1;1,1]. After toggle 0,0: [3,1;1,1]. After turn off 2x2: [2,0;0,0] = 2.
    expect(solver.solve(solver.parse(raw))).toBe('2');
  });

  it('downsamples grid blocks with exact total, max, and block averages', () => {
    const grid = new Uint16Array([
      4, 0, 2, 2,
      0, 0, 2, 2,
      1, 1, 0, 0,
      1, 1, 0, 0,
    ]);
    const summary = downsampleGrid(grid, 4, 2);
    expect(summary.totalValue).toBe(16);
    expect(summary.maxCellValue).toBe(4);
    expect(Array.from(summary.preview)).toEqual([1, 2, 1, 0]);
  });

  it('traces initial state plus sampled instructions on small grid', () => {
    const solver = new LightGridSolver(BRIGHTNESS_LIGHT_POLICY, 10);
    const raw = [
      'turn on 0,0 through 9,9',
      'toggle 0,0 through 4,4',
      'turn off 0,0 through 1,1',
      'turn on 5,5 through 9,9',
    ].join('\n');
    const parsed = solver.parse(raw);

    const full = solver.trace(parsed);
    expect(full).toHaveLength(5);
    expect(full[0]).toMatchObject({
      stepIndex: 0,
      instructionIndex: null,
      totalInstructions: 4,
      currentInstruction: null,
      totalValue: 0,
      maxCellValue: 0,
      previewSize: 10,
      gridSize: 10,
    });
    expect(full[4]).toMatchObject({
      stepIndex: 4,
      instructionIndex: 3,
      totalInstructions: 4,
      totalValue: 171,
      maxCellValue: 3,
    });

    const sampled = solver.trace(parsed, { maxSteps: 3 });
    expect(sampled).toHaveLength(3);
    expect(sampled[0]!.instructionIndex).toBeNull();
    expect(sampled[2]!.instructionIndex).toBe(3);
    expect(sampled[2]!.totalValue).toBe(171);
  });

  it('caps previewSize at 100 for full 1000x1000 trace', () => {
    const solver = new LightGridSolver(BINARY_LIGHT_POLICY, GRID_SIZE);
    const frames = solver.trace(solver.parse('turn on 0,0 through 99,99'), { maxSteps: 1 });
    expect(frames).toHaveLength(1);
    expect(frames[0]!.previewSize).toBe(100);
    expect(frames[0]!.previewCells).toHaveLength(10000);
    expect(frames[0]!.totalValue).toBe(10000);
  });

  it('rejects invalid gridSize, invalid maxSteps, and out-of-bounds instructions', () => {
    expect(() => new LightGridSolver(BINARY_LIGHT_POLICY, 0)).toThrow(RangeError);
    expect(() => new LightGridSolver(BINARY_LIGHT_POLICY, 2.5)).toThrow(RangeError);

    const smallSolver = new LightGridSolver(BINARY_LIGHT_POLICY, 10);
    expect(() => smallSolver.solve(smallSolver.parse('turn on 0,0 through 10,5'))).toThrow(RangeError);
    expect(() => smallSolver.solve(smallSolver.parse('turn on 0,0 through 5,10'))).toThrow(RangeError);
    expect(() => smallSolver.trace(smallSolver.parse('turn on 0,0 through 1,1'), { maxSteps: 0 })).toThrow(RangeError);
  });
});
