import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_ROSTER = [
  'Comet can fly 14 km/s for 10 seconds, but then must rest for 127 seconds.',
  'Dancer can fly 16 km/s for 11 seconds, but then must rest for 162 seconds.',
].join('\n');

describe('2015 Day 14 Part 2 solver', () => {
  it('computes winning lead points over 2503 seconds for the AoC sample roster', () => {
    const result = executeSolver(solver, SAMPLE_ROSTER);
    expect(result.answer).toBe('1564');
    expect(solver.trace(SAMPLE_ROSTER, { maxSteps: 5 })).toHaveLength(5);
  });

  it('rejects malformed reindeer descriptions', () => {
    expect(() => solver.solve('Comet runs fast.')).toThrow(/invalid reindeer/i);
  });
});
