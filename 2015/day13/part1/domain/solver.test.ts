import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'Alice would gain 54 happiness units by sitting next to Bob.',
  'Alice would lose 79 happiness units by sitting next to Carol.',
  'Alice would lose 2 happiness units by sitting next to David.',
  'Bob would gain 83 happiness units by sitting next to Alice.',
  'Bob would lose 7 happiness units by sitting next to Carol.',
  'Bob would lose 63 happiness units by sitting next to David.',
  'Carol would lose 62 happiness units by sitting next to Alice.',
  'Carol would gain 60 happiness units by sitting next to Bob.',
  'Carol would gain 55 happiness units by sitting next to David.',
  'David would gain 46 happiness units by sitting next to Alice.',
  'David would lose 7 happiness units by sitting next to Bob.',
  'David would gain 41 happiness units by sitting next to Carol.',
].join('\n');

describe('2015 Day 13 Part 1 solver', () => {
  it('solves the 4-guest AoC example to optimal happiness 330 and builds trace', () => {
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('330');

    const trace = solver.trace(EXAMPLE_INPUT, { maxSteps: 3 });
    expect(trace).toHaveLength(3);
    expect(trace[2]?.closesTable).toBe(true);
    expect(trace[2]?.cumulativeHappiness).toBe(330);
  });

  it('rejects incomplete seating graphs', () => {
    expect(() =>
      solver.solve([
        'Alice would gain 54 happiness units by sitting next to Bob.',
        'Bob would gain 83 happiness units by sitting next to Alice.',
        'Alice would lose 79 happiness units by sitting next to Carol.',
      ].join('\n')),
    ).toThrow(/incomplete/i);
  });
});
