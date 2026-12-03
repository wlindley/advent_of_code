import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const OFFICIAL_EXAMPLE = [
  'value 5 goes to bot 2',
  'bot 2 gives low to bot 1 and high to bot 0',
  'value 3 goes to bot 1',
  'bot 1 gives low to output 1 and high to bot 0',
  'bot 0 gives low to output 2 and high to output 0',
  'value 2 goes to bot 2',
].join('\n');

describe('2016 Day 10 Part 2 solver', () => {
  it('uses output-product mode and multiplies output bins 0, 1, 2 -> 30', () => {
    expect(solver.mode).toBe('output-product');
    expect(executeSolver(solver, OFFICIAL_EXAMPLE).answer).toBe(30);
    const spec = solver.parse(OFFICIAL_EXAMPLE);
    const frames = solver.trace(spec, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.outputs.map((o) => o.chips[0])).toEqual([5, 2, 3]);
  });
});
