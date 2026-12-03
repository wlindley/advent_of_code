import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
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

describe('2018 Day 12 Part 1 solver', () => {
  it('solves the official 20-generation example and produces bounded trace frames', () => {
    expect(solver.mode).toBe('short-20');
    expect(solver.targetGenerations).toBe(20n);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('325');

    const config = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(config, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[frames.length - 1]!.state.potSum).toBe(325n);
  });

  it('rejects invalid tunnel configurations', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('initial state: #.#\n..... => #')).toThrow(RangeError);
  });
});
