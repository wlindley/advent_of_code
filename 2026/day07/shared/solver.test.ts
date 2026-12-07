import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  LocationSolver,
  SHOVEL_LOCATION_POLICY,
} from './solver';

const EXAMPLE_INPUT = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B',
].join('\n');

describe('2026 day07 shared LocationSolver', () => {
  it('solves the official example with SHOVEL_LOCATION_POLICY', () => {
    const solver = new LocationSolver(SHOVEL_LOCATION_POLICY);
    expect(Object.isFrozen(solver)).toBe(true);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('10185,13797');
  });

  it('builds plot nodes and directed edges for visualization', () => {
    const solver = new LocationSolver(SHOVEL_LOCATION_POLICY);
    const manual = solver.parse(EXAMPLE_INPUT);
    const plot = solver.buildPlot(manual);
    expect(Object.isFrozen(plot)).toBe(true);
    expect(plot.targetNames).toEqual(['SHOVEL']);
    expect(plot.answer).toBe('10185,13797');
    expect(plot.nodes).toHaveLength(7);
    expect(plot.edges).toHaveLength(6);

    const singlePlot = solver.buildPlot(solver.parse('SHOVEL is at 0,0'));
    expect(singlePlot.nodes).toHaveLength(1);
    expect(singlePlot.edges).toHaveLength(0);
  });

  it('produces complete and sampled trace steps and validates maxSteps', () => {
    const solver = new LocationSolver(SHOVEL_LOCATION_POLICY);
    const manual = solver.parse(EXAMPLE_INPUT);

    const full = solver.trace(manual);
    expect(Object.isFrozen(full)).toBe(true);
    expect(full).toHaveLength(7);
    expect(full[0]?.resolvedCount).toBe(1);
    expect(full[0]?.answerSoFar).toBe('...');
    expect(full.at(-1)?.activeName).toBe('SHOVEL');
    expect(full.at(-1)?.answerSoFar).toBe('10185,13797');

    const sampled3 = solver.trace(manual, { maxSteps: 3 });
    expect(sampled3).toHaveLength(3);
    expect(sampled3[0]?.resolvedCount).toBe(1);
    expect(sampled3.at(-1)?.resolvedCount).toBe(7);

    const sampled1 = solver.trace(manual, { maxSteps: 1 });
    expect(sampled1).toHaveLength(1);
    expect(sampled1[0]?.answerSoFar).toBe('10185,13797');

    expect(DEFAULT_MAX_TRACE_STEPS).toBeGreaterThan(0);
    expect(() => solver.trace(manual, { maxSteps: 0 })).toThrow(/positive integer/i);
  });
});
