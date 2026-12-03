import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  FINAL_DESTINATION_POLICY,
  FIRST_REVISIT_POLICY,
  TaxicabSolver,
  manhattanDistance,
} from './taxicab';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

describe('manhattanDistance', () => {
  it('computes |x| + |y| for origin and signed coordinates', () => {
    expect(manhattanDistance({ x: 0, y: 0 })).toBe(0);
    expect(manhattanDistance({ x: 3, y: -4 })).toBe(7);
    expect(manhattanDistance({ x: -5, y: 2 })).toBe(7);
  });
});

describe('FINAL_DESTINATION_POLICY & TaxicabSolver', () => {
  const solver = new TaxicabSolver(FINAL_DESTINATION_POLICY);

  it.each([
    ['R2, L3', 5],
    ['R2, R2, R2', 2],
    ['R5, L5, R5, R3', 12],
  ])('solves official Part 1 example %s -> %i', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('handles both L and R turns across all 4 headings N, E, S, W', () => {
    expect(solver.solve(solver.parse('R1, R1, R1, R1'))).toBe(0);
    expect(solver.solve(solver.parse('L1, L1, L1, L1'))).toBe(0);
    expect(solver.solve(solver.parse('L2, L3'))).toBe(5);
  });

  it('exposes mode, policyLabel, and bounded trace options', () => {
    expect(solver.mode).toBe('final-destination');
    expect(solver.policyLabel).toContain('Final Destination');
    const instructions = solver.parse('R5, L5, R5, R3');
    const full = solver.trace(instructions);
    expect(full).toHaveLength(5);
    expect(full[0]!.instructionIndex).toBe(-1);
    expect(full[0]!.instructionLabel).toBe('Start');
    expect(full[0]!.heading).toBe(0);
    expect(full[0]!.position).toEqual({ x: 0, y: 0 });
    expect(full[0]!.revisitPoint).toBeNull();
    expect(full[4]!.distance).toBe(12);
    expect(full[4]!.pathPoints).toHaveLength(5);

    expect(solver.trace(instructions, {})).toHaveLength(5);
    const sampled = solver.trace(instructions, { maxSteps: 3 });
    expect(sampled).toHaveLength(3);
    expect(sampled[2]!.distance).toBe(12);

    const single = solver.trace(instructions, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.step).toBe(4);
    expect(single[0]!.distance).toBe(12);
  });

  it('caps default trace length at DEFAULT_MAX_TRACE_STEPS for long routes', () => {
    const longInput = Array.from({ length: 60 }, (_, i) => (i % 2 === 0 ? 'R1' : 'L1')).join(', ');
    const frames = solver.trace(solver.parse(longInput));
    expect(frames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(frames[frames.length - 1]!.step).toBe(60);
  });

  it.each([0, -1, 2.5])('rejects invalid maxSteps=%s', (maxSteps) => {
    const instructions = solver.parse('R2, L3');
    expect(() => solver.trace(instructions, { maxSteps })).toThrow(RangeError);
  });
});

describe('FIRST_REVISIT_POLICY & TaxicabSolver', () => {
  const solver = new TaxicabSolver(FIRST_REVISIT_POLICY);

  it('solves official Part 2 example R8, R4, R4, R8 -> 4', () => {
    expect(executeSolver(solver, 'R8, R4, R4, R8').answer).toBe(4);
  });

  it('detects revisiting the origin (0, 0) -> 0', () => {
    expect(executeSolver(solver, 'R1, R1, R1, R1').answer).toBe(0);
    expect(executeSolver(solver, 'L1, L1, L1, L1').answer).toBe(0);
  });

  it('throws descriptive error when no intersection is revisited', () => {
    const instructions = solver.parse('R2, L3');
    expect(() => solver.solve(instructions)).toThrow(/no intersection.*revisited/i);
    expect(() => solver.trace(instructions)).toThrow(/no intersection.*revisited/i);
  });

  it('exposes mode, policyLabel, and bounded trace with revisitPoint', () => {
    expect(solver.mode).toBe('first-revisit');
    expect(solver.policyLabel).toContain('First Revisit');
    const instructions = solver.parse('R8, R4, R4, R8');
    const full = solver.trace(instructions);
    expect(full).toHaveLength(5);
    expect(full[4]!.position).toEqual({ x: 4, y: 0 });
    expect(full[4]!.revisitPoint).toEqual({ x: 4, y: 0 });
    expect(full[4]!.distance).toBe(4);
    expect(full[4]!.summary).toContain('revisit');

    expect(solver.trace(instructions, {})).toHaveLength(5);
    const sampled = solver.trace(instructions, { maxSteps: 3 });
    expect(sampled).toHaveLength(3);
    expect(sampled[2]!.revisitPoint).toEqual({ x: 4, y: 0 });

    const single = solver.trace(instructions, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.distance).toBe(4);
    expect(() => solver.trace(instructions, { maxSteps: 0 })).toThrow(RangeError);
  });
});
