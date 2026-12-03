import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'p=<-6,0,0>, v=< 3,0,0>, a=< 0,0,0>',
  'p=<-4,0,0>, v=< 2,0,0>, a=< 0,0,0>',
  'p=<-2,0,0>, v=< 1,0,0>, a=< 0,0,0>',
  'p=< 3,0,0>, v=<-1,0,0>, a=< 0,0,0>',
].join('\n');

describe('2017 Day 20 Part 2 solver', () => {
  it('leaves 1 surviving particle after simultaneous collision elimination on the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('survivors');
    expect(solver.solve(parsed)).toBe(1);
  });

  it('produces bounded trace frames ending with 1 surviving particle', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames.length).toBeGreaterThan(0);
    expect(frames[frames.length - 1]!.aliveCount).toBe(1);
  });
});
