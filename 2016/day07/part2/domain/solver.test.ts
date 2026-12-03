import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = ['aba[bab]xyz', 'xyx[xyx]xyx', 'aaa[kek]eke', 'zazbz[bzb]cdb'].join('\n');

describe('2016 Day 7 Part 2 solver', () => {
  it('uses ssl mode, solves official 4-line example -> 3, and emits bounded trace frames', () => {
    expect(solver.mode).toBe('ssl');
    expect(executeSolver(solver, EXAMPLE).answer).toBe(3);
    const addresses = solver.parse(EXAMPLE);
    const frames = solver.trace(addresses, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.evaluation.supported).toBe(true);
    expect(frames[2]!.supportedSoFar).toBe(3);
  });
});
