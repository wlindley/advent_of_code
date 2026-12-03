import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'p=< 3,0,0>, v=< 2,0,0>, a=<-1,0,0>',
  'p=< 4,0,0>, v=< 0,0,0>, a=<-2,0,0>',
].join('\n');

describe('2017 Day 20 Part 1 solver', () => {
  it('identifies particle 0 as closest in the long term on the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('closest');
    expect(solver.solve(parsed)).toBe(0);
  });

  it('produces bounded trace frames tracking the focus particle', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[0]!.step).toBe(1);
    expect(frames[5]!.focusParticleId).toBe(0);
    expect(frames[5]!.aliveCount).toBe(2);
  });
});
