import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'Sue 1: children: 2, cats: 7, goldfish: 5',
  'Sue 2: cars: 2, perfumes: 2, trees: 3',
  'Sue 3: children: 3, cats: 7, goldfish: 5',
  'Sue 4: children: 3, cats: 9, goldfish: 2',
  'Sue 5: samoyeds: 1, akitas: 0, vizslas: 0',
].join('\n');

describe('2015 Day 16 Part 1 solver', () => {
  it('finds the unique exact-match Aunt Sue and traces up to the match', () => {
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('3');

    const trace = solver.trace(EXAMPLE_INPUT, { maxSteps: 2 });
    expect(trace).toHaveLength(2);
    expect(trace[1]!.matched).toBe(true);
    expect(trace[1]!.matchedSueId).toBe(3);
  });

  it('rejects empty or invalid Sue input', () => {
    expect(() => solver.solve('')).toThrow(/At least one Aunt Sue/i);
    expect(() => solver.solve('Sue X: cats: 7')).toThrow(/Invalid Aunt Sue line/);
  });
});
