import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 6 Part 1 solver', () => {
  const examples = [
    'turn on 0,0 through 999,999',
    'toggle 0,0 through 999,0',
    'turn off 499,499 through 500,500',
  ].join('\n');

  it('computes 998996 lit lights across the official 3-instruction example', () => {
    expect(solver.policy.id).toBe('binary');
    expect(solver.gridSize).toBe(1000);
    expect(executeSolver(solver, examples).answer).toBe('998996');
  });

  it('produces a bounded trace ending at the final binary light count', () => {
    const frames = solver.trace(solver.parse(examples), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.instructionIndex).toBeNull();
    expect(frames[0]!.totalValue).toBe(0);
    expect(frames[2]).toMatchObject({
      stepIndex: 2,
      instructionIndex: 2,
      totalInstructions: 3,
      totalValue: 998996,
      maxCellValue: 1,
    });
  });
});
