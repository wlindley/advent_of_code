import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  '.#.#...|#.',
  '.....#|##|',
  '.|..|...#.',
  '..|#.....#',
  '#.#|||#|#|',
  '...#.||...',
  '.|....|...',
  '||...#|.#|',
  '|.||||..|.',
  '...#.|..|.',
].join('\n');

describe('2018 Day 18 Part 2 solver', () => {
  it('detects state cycles and extrapolates to 1,000,000,000 minutes with bounded trace', () => {
    expect(solver.mode).toBe('one-billion');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(0);

    const area = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(area, { maxSteps: 10 });
    expect(frames.length).toBeGreaterThan(0);
    const last = frames[frames.length - 1]!;
    expect(last.minute).toBe(1_000_000_000);
    expect(last.jumpedToTarget).toBe(true);
    expect(last.cycle).not.toBeNull();
  });

  it('rejects malformed lumber grids', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
