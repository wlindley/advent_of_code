import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { CALIBRATION_STRATEGY, MedicineSolver, SYNTHESIS_STRATEGY } from '../../shared';
import { solver } from './index';

const EXAMPLE_INPUT = ['H => HO', 'H => OH', 'O => HH', '', 'HOH'].join('\n');

describe('2015 Day 19 Part 1 solver', () => {
  it('configures CALIBRATION_STRATEGY and freezes the solver instance', () => {
    expect(solver.strategy).toBe(CALIBRATION_STRATEGY);
    expect(Object.isFrozen(solver)).toBe(true);
  });

  it('parses and solves the AoC example via executeSolver', () => {
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('4');
  });

  it('produces traces with default and explicit maxSteps options', () => {
    const spec = solver.parse(EXAMPLE_INPUT);
    const fullTrace = solver.trace(spec);
    expect(fullTrace).toHaveLength(5);
    expect(fullTrace[fullTrace.length - 1]!.distinctCount).toBe(4);

    const boundedTrace = solver.trace(spec, { maxSteps: 2 });
    expect(boundedTrace).toHaveLength(2);
    expect(boundedTrace[1]!.distinctCount).toBe(4);
  });

  it('supports SYNTHESIS_STRATEGY through MedicineSolver without churn', () => {
    const synthSolver = new MedicineSolver(SYNTHESIS_STRATEGY);
    const raw = ['e => H', 'e => O', 'H => HO', 'H => OH', 'O => HH', '', 'HOH'].join('\n');
    expect(executeSolver(synthSolver, raw).answer).toBe('3');
    const trace = synthSolver.trace(synthSolver.parse(raw), { maxSteps: 3 });
    expect(trace).toHaveLength(3);
  });
});
