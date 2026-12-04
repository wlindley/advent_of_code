import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'Comet can fly 14 km/s for 10 seconds, but then must rest for 127 seconds.',
  'Dancer can fly 16 km/s for 11 seconds, but then must rest for 162 seconds.',
].join('\n');

describe('2015 Day 14 Part 1 solver', () => {
  it('solves the Comet & Dancer example at 2503 seconds and builds bounded trace', () => {
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('2660');

    const trace = solver.trace(EXAMPLE_INPUT, { maxSteps: 5 });
    expect(trace).toHaveLength(5);
    expect(trace[0]?.second).toBe(1);
    expect(trace[4]?.second).toBe(2503);
    expect(trace[4]?.leaderDistanceKm).toBe(2660);
  });

  it('rejects empty or invalid reindeer input', () => {
    expect(() => solver.solve('')).toThrow(/at least one reindeer/i);
    expect(() => solver.solve('Comet is speedy')).toThrow(/invalid reindeer/i);
  });
});
