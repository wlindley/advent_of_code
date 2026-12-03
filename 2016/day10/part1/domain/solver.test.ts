import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'value 61 goes to bot 2',
  'bot 2 gives low to bot 1 and high to bot 0',
  'value 3 goes to bot 1',
  'bot 1 gives low to output 1 and high to bot 0',
  'bot 0 gives low to output 2 and high to output 0',
  'value 17 goes to bot 2',
].join('\n');

describe('2016 Day 10 Part 1 solver', () => {
  it('binds createComparatorPolicy(17, 61) and identifies bot 2 on the example topology', () => {
    expect(solver.mode).toBe('comparator');
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe(2);
  });

  it('produces trace frames marking the (17, 61) comparison event', () => {
    const spec = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(spec);
    expect(frames).toHaveLength(4);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.isTargetEvent).toBe(false);
    expect(frames[1]!.event?.botId).toBe(2);
    expect(frames[1]!.isTargetEvent).toBe(true);
    expect(frames[2]!.isTargetEvent).toBe(false);
  });
});
