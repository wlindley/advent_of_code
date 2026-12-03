import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = 'ULL\nRRDDD\nLURDL\nUUUUD';

describe('2016 Day 2 Part 2 solver', () => {
  it('decodes 5DB3 on the 5x5 diamond keypad for the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('diamond-5x5');
    expect(solver.solve(parsed)).toBe('5DB3');
  });

  it('produces bounded trace frames ending with code 5DB3', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[frames.length - 1]!.codeSoFar).toBe('5DB3');
  });
});
