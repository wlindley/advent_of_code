import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.',
  'The second floor contains a hydrogen generator.',
  'The third floor contains a lithium generator.',
  'The fourth floor contains nothing relevant.',
].join('\n');

describe('2016 Day 11 Part 1 solver', () => {
  it('binds STANDARD_SETUP_POLICY and solves the official example in 11 steps', () => {
    expect(solver.policyId).toBe('standard');
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe(11);
  });

  it('produces 12 trace frames ending with all 4 items on floor 4', () => {
    const spec = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(spec);
    expect(frames).toHaveLength(12);
    expect(frames[0]!.elevator).toBe(0);
    expect(frames[0]!.floor4ItemCount).toBe(0);
    expect(frames[11]!.elevator).toBe(3);
    expect(frames[11]!.floor4ItemCount).toBe(4);
  });
});
