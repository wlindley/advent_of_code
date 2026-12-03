import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = ['0/2', '2/2', '2/3', '3/4', '3/5', '0/1', '10/1', '9/10'].join('\n');

describe('2017 Day 24 Part 1 solver', () => {
  it('solves the 8-component example to 31 in strongest mode', () => {
    const components = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('strongest');
    expect(solver.solve(components)).toBe(31);
  });

  it('produces bounded trace frames ending at strength 31', () => {
    const components = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(components, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.mode).toBe('strongest');
    expect(frames[2]!.strength).toBe(31);
    expect(frames[2]!.length).toBe(3);
  });
});
