import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_SCAN = [
  'x=495, y=2..7',
  'y=7, x=495..501',
  'x=501, y=3..7',
  'x=498, y=2..4',
  'x=506, y=1..2',
  'x=498, y=10..13',
  'x=504, y=10..13',
  'y=13, x=498..504',
].join('\n');

describe('2018 Day 17 Part 1 solver', () => {
  it('counts all reachable water tiles within minY..maxY for the official example', () => {
    expect(solver.mode).toBe('all-reachable');
    expect(solver.policyLabel).toBe('All Reachable Water (| + ~)');
    expect(executeSolver(solver, EXAMPLE_SCAN).answer).toBe(57);

    const scan = solver.parse(EXAMPLE_SCAN);
    const frames = solver.trace(scan, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.targetAnswer).toBe(57);
  });

  it('rejects malformed scans', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
