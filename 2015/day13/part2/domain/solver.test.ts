import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_TABLE = [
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

describe('2015 Day 13 Part 2 solver', () => {
  it('computes maximum circular seating happiness with neutral host included', () => {
    const result = executeSolver(solver, SAMPLE_TABLE);
    expect(result.answer).toBe('286');
    expect(solver.trace(SAMPLE_TABLE, { maxSteps: 3 })).toHaveLength(3);
  });

  it('rejects malformed happiness lines', () => {
    expect(() => solver.solve('Alice likes Bob.')).toThrow(/malformed/i);
  });
});
