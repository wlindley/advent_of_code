import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  '     |          ',
  '     |  +--+    ',
  '     A  |  C    ',
  ' F---|----E|--+ ',
  '     |  |  |  D ',
  '     +B-+  +--+ ',
].join('\n');

describe('2017 Day 19 Part 1 solver', () => {
  it('collects ABCDEF along the official routing diagram', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('letters');
    expect(solver.solve(parsed)).toBe('ABCDEF');
  });

  it('produces bounded trace frames ending with all collected letters', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 8 });
    expect(frames).toHaveLength(8);
    expect(frames[0]!.step).toBe(1);
    expect(frames[7]!.lettersSoFar).toBe('ABCDEF');
    expect(frames[7]!.totalSteps).toBe(38);
  });
});
