import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = 'depth: 510\ntarget: 10,10';

describe('2018 Day 22 Part 2 solver', () => {
  it('computes minimum rescue minutes via 3-tool A* and emits bounded trace', () => {
    expect(solver.mode).toBe('fastest-rescue');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(45);

    const spec = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(spec, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[frames.length - 1]!.activeStep!.minutes).toBe(45);
  });

  it('rejects malformed cave specifications', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
