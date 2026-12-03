import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const DUAL_EXAMPLE = [
  '101 301 501',
  '102 302 502',
  '103 303 503',
  '201 401 601',
  '202 402 602',
  '203 403 603',
].join('\n');

describe('2016 Day 3 Part 1 solver', () => {
  it('solves impossible example 5 10 25 -> 0 and dual 6-row example -> 3', () => {
    expect(executeSolver(solver, '5 10 25').answer).toBe(0);
    expect(executeSolver(solver, DUAL_EXAMPLE).answer).toBe(3);
  });

  it('uses rows mode and emits bounded trace frames', () => {
    expect(solver.mode).toBe('rows');
    const rows = solver.parse(DUAL_EXAMPLE);
    const frames = solver.trace(rows, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[0]!.current.isValid).toBe(false);
    expect(frames[3]!.validSoFar).toBe(3);
    expect(frames[3]!.current.isValid).toBe(true);
  });
});
