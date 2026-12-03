import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  '../.. => .#./..#/###',
  '../.# => ##./#../...',
  '##/.. => .#./..#/###',
  '#./.# => .#./..#/###',
  '##/#. => .#./..#/###',
  '##/## => .#./..#/###',
  '.#./..#/### => #..#/..../..../#..#',
  '##./#../... => #..#/..../..../#..#',
].join('\n');

describe('2017 Day 21 Part 2 solver', () => {
  it('computes 2,066,715 lit pixels after 18 iterations on the closed 8-rule example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('iter-18');
    expect(solver.solve(parsed)).toBe(2066715);
  });

  it('produces bounded trace frames ending at iteration 18 with exact lit pixel count', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    const last = frames[frames.length - 1]!;
    expect(last.iteration).toBe(18);
    expect(last.litPixels).toBe(2066715);
    expect(last.isCropped).toBe(true);
  });
});
