import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = 'depth: 510\ntarget: 10,10';

describe('2018 Day 22 Part 1 solver', () => {
  it('computes risk level 114 for official example and produces bounded trace', () => {
    expect(solver.mode).toBe('risk-level');
    expect(solver.policyLabel).toBe('Target Risk Level');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(114);

    const spec = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(spec, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[4]!.scanRow).toBe(10);
    expect(frames[4]!.runningRisk).toBe(114);
  });

  it('rejects malformed cave inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
