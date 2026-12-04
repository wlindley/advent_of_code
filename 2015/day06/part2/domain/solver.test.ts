import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 6 Part 2 solver', () => {
  const examples = [
    'turn on 0,0 through 0,0',
    'toggle 0,0 through 999,999',
  ].join('\n');

  it('computes 2000001 total brightness across the official Part 2 examples', () => {
    expect(solver.policy.id).toBe('brightness');
    expect(solver.gridSize).toBe(1000);
    expect(executeSolver(solver, 'turn on 0,0 through 0,0').answer).toBe('1');
    expect(executeSolver(solver, 'toggle 0,0 through 999,999').answer).toBe('2000000');
    expect(executeSolver(solver, examples).answer).toBe('2000001');
  });

  it('produces a bounded trace ending at the final total brightness', () => {
    const frames = solver.trace(solver.parse(examples), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.instructionIndex).toBeNull();
    expect(frames[0]!.totalValue).toBe(0);
    expect(frames[2]).toMatchObject({
      stepIndex: 2,
      instructionIndex: 1,
      totalInstructions: 2,
      totalValue: 2000001,
      maxCellValue: 3,
    });
  });
});
