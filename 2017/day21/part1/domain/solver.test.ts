import { describe, expect, it } from 'vitest';
import { solver } from './index';

const CLOSED_EXAMPLE = [
  '../.. => .#./..#/###',
  '../.# => ##./#../...',
  '##/.. => .#./..#/###',
  '#./.# => .#./..#/###',
  '##/#. => .#./..#/###',
  '##/## => .#./..#/###',
  '.#./..#/### => #..#/..../..../#..#',
  '##./#../... => #..#/..../..../#..#',
].join('\n');

describe('2017 Day 21 Part 1 solver', () => {
  it('solves 5 fractal enhancement iterations on the closed example', () => {
    const parsed = solver.parse(CLOSED_EXAMPLE);
    expect(solver.mode).toBe('iter-5');
    expect(solver.solve(parsed)).toBe(108);
  });

  it('produces bounded trace frames ending at iteration 5', () => {
    const parsed = solver.parse(CLOSED_EXAMPLE);
    const frames = solver.trace(parsed);
    expect(frames).toHaveLength(6);
    expect(frames[0]!.iteration).toBe(0);
    expect(frames[0]!.litPixels).toBe(5);
    expect(frames[5]!.iteration).toBe(5);
    expect(frames[5]!.gridSize).toBe(18);
    expect(frames[5]!.litPixels).toBe(108);
  });
});
