import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  'initial state: #..#.#..##......###...###',
  '',
  '...## => #',
  '..#.. => #',
  '.#... => #',
  '.#.#. => #',
  '.#.## => #',
  '.##.. => #',
  '.#### => #',
  '#.#.# => #',
  '#.### => #',
  '##.#. => #',
  '##.## => #',
  '###.. => #',
  '###.# => #',
  '####. => #',
].join('\n');

describe('2018 Day 12 Part 2 solver', () => {
  it('extrapolates 50 billion generations via cycle detection and emits bounded trace', () => {
    expect(solver.mode).toBe('long-50b');
    expect(executeSolver(solver, EXAMPLE).answer).toBe('999999999374');

    const config = solver.parse(EXAMPLE);
    const frames = solver.trace(config, { maxSteps: 12 });
    expect(frames).toHaveLength(12);
    const last = frames[frames.length - 1]!;
    expect(last.jumpedToTarget).toBe(true);
    expect(last.state.generation).toBe(50_000_000_000n);
    expect(last.state.potSum).toBe(999_999_999_374n);
  });

  it('rejects malformed puzzle input', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
