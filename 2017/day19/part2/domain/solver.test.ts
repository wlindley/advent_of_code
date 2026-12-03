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

describe('2017 Day 19 Part 2 solver', () => {
  it('counts 38 total steps on the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('steps');
    expect(solver.solve(parsed)).toBe(38);
  });

  it('produces bounded trace frames ending at 38 steps', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[frames.length - 1]!.stepsSoFar).toBe(38);
  });
});
