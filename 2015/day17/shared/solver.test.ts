import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { EggnogContainerSolver } from './solver';
import { ALL_COMBINATIONS_POLICY, MIN_CONTAINERS_POLICY } from './subsetSum';

const EXAMPLE_25 = ['20', '15', '10', '5', '5'].join('\n');
const SCALED_150 = ['120', '90', '60', '30', '30'].join('\n');

describe('EggnogContainerSolver', () => {
  it('solves Part 1 and Part 2 policies for 25-liter and 150-liter inputs', () => {
    const p1 = new EggnogContainerSolver(ALL_COMBINATIONS_POLICY, 25);
    const p2 = new EggnogContainerSolver(MIN_CONTAINERS_POLICY, 25);
    const p1Scaled = new EggnogContainerSolver(ALL_COMBINATIONS_POLICY, 150);

    expect(Object.isFrozen(p1)).toBe(true);
    expect(p1.parse(EXAMPLE_25)).toBe(EXAMPLE_25);
    expect(executeSolver(p1, EXAMPLE_25).answer).toBe('4');
    expect(executeSolver(p2, EXAMPLE_25).answer).toBe('3');
    expect(executeSolver(p1Scaled, SCALED_150).answer).toBe('4');
  });

  it('produces bounded trace steps matching default and custom maxSteps', () => {
    const solver = new EggnogContainerSolver(ALL_COMBINATIONS_POLICY, 25);
    const full = solver.trace(EXAMPLE_25);
    expect(full).toHaveLength(6);
    expect(full[full.length - 1]!.snapshot.totalWays).toBe(4);

    const bounded = solver.trace(EXAMPLE_25, { maxSteps: 3 });
    expect(bounded).toHaveLength(3);
    expect(bounded[bounded.length - 1]!.snapshot.totalWays).toBe(4);
  });

  it('rejects negative or non-integer targetLiters and invalid trace options', () => {
    expect(() => new EggnogContainerSolver(ALL_COMBINATIONS_POLICY, -1)).toThrow(RangeError);
    expect(() => new EggnogContainerSolver(ALL_COMBINATIONS_POLICY, 12.5)).toThrow(RangeError);

    const solver = new EggnogContainerSolver(ALL_COMBINATIONS_POLICY, 25);
    expect(() => solver.trace(EXAMPLE_25, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.solve('')).toThrow(/at least one container/i);
  });
});
