import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2016 Day 1 Part 2 solver', () => {
  it('computes distance 4 to the first revisited intersection on R8, R4, R4, R8', () => {
    const parsed = solver.parse('R8, R4, R4, R8');
    expect(solver.mode).toBe('first-revisit');
    expect(solver.solve(parsed)).toBe(4);
  });

  it('produces bounded trace frames ending at the revisited intersection (4, 0)', () => {
    const parsed = solver.parse('R8, R4, R4, R8');
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames.length).toBeGreaterThan(0);
    const last = frames[frames.length - 1]!;
    expect(last.distance).toBe(4);
    expect(last.revisitPoint).toEqual({ x: 4, y: 0 });
  });
});
