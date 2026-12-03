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

describe('2016 Day 3 Part 2 solver', () => {
  it('groups vertically by 3-row column blocks (dual example -> 6)', () => {
    expect(executeSolver(solver, DUAL_EXAMPLE).answer).toBe(6);
  });

  it('uses columns mode, rejects non-multiple-of-3 row counts, and emits bounded trace frames', () => {
    expect(solver.mode).toBe('columns');
    expect(() => executeSolver(solver, '1 2 3\n4 5 6')).toThrow();
    const rows = solver.parse(DUAL_EXAMPLE);
    const frames = solver.trace(rows, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[0]!.current.isValid).toBe(true);
    expect(frames[3]!.validSoFar).toBe(6);
  });
});
