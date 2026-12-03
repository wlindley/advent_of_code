import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2017 Day 16 Part 2 solver', () => {
  it('computes the exact 1,000,000,000-dance lineup on the 16-dancer example', () => {
    const parsed = solver.parse('s1,x3/4,pe/b');
    expect(solver.mode).toBe('billion-dances');
    expect(solver.solve(parsed)).toBe('ghidjklmnopabcef');
  });

  it('produces bounded binary-exponentiation trace frames ending at the final lineup', () => {
    const parsed = solver.parse('s1,x3/4,pe/b');
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.lineup).toBe('ghidjklmnopabcef');
  });
});
