import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import {
  EXAMPLE_PART2_2W0B_ANSWER,
  EXAMPLE_PART2_BASE_DURATION,
  EXAMPLE_PART2_WORKERS,
  EXAMPLE_SLEIGH_STEPS,
  createParallelPolicy,
} from '../../shared';
import { solver } from './index';

describe('2018 Day 7 Part 2 solver', () => {
  it('matches the official 2-worker/0s example (15) and 5-worker/60s schedule (253)', () => {
    const graph = solver.parse(EXAMPLE_SLEIGH_STEPS);
    expect(String(createParallelPolicy(EXAMPLE_PART2_WORKERS, EXAMPLE_PART2_BASE_DURATION).solve(graph))).toBe(
      EXAMPLE_PART2_2W0B_ANSWER,
    );

    const result = executeSolver(solver, EXAMPLE_SLEIGH_STEPS);
    expect(result.answer).toBe(253);
  });

  it('produces full and bounded parallel traces and rejects cycles or invalid options', () => {
    const graph = solver.parse(EXAMPLE_SLEIGH_STEPS);
    const full = solver.trace(graph);
    expect(full[0]?.mode).toBe('parallel');
    expect(full[full.length - 1]?.time).toBe(253);

    const bounded = solver.trace(graph, { maxSteps: 4 });
    expect(bounded).toHaveLength(4);
    expect(bounded[3]?.time).toBe(253);

    expect(() =>
      solver.solve(
        solver.parse('Step A must be finished before step B can begin.\nStep B must be finished before step A can begin.'),
      ),
    ).toThrow(RangeError);
    expect(() => solver.trace(graph, { maxSteps: 0 })).toThrow(RangeError);
  });
});
