import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import {
  EXAMPLE_RUN_ANSWER,
  EXAMPLE_SPRINGDROID_PROGRAM,
  MAX_SPRINGSCRIPT_INSTRUCTIONS,
  SENSOR_ORDER,
  simulateHullCrossing,
  type SensorWindow,
} from '../../shared';
import { solver } from './index';

function buildSensorWindowFromMask(mask: number): SensorWindow {
  const sensors: Record<string, boolean> = {};
  for (let i = 0; i < SENSOR_ORDER.length; i += 1) {
    sensors[SENSOR_ORDER[i]!] = ((mask >> i) & 1) === 1;
  }
  return sensors as SensorWindow;
}

function isHullSolvableByDp(hull: string): boolean {
  const n = hull.length;
  const canCross = new Array<boolean>(n + 4).fill(true);
  for (let i = n - 1; i >= 0; i -= 1) {
    canCross[i] = hull[i] === '#' && (canCross[i + 1]! || canCross[i + 4]!);
  }
  return canCross[0]!;
}

describe('2019 Day 21 Part 2 solver', () => {
  it('solves the example RUN Intcode program and exposes RUN policy metadata', () => {
    const result = executeSolver(solver, EXAMPLE_SPRINGDROID_PROGRAM);
    expect(result.answer).toBe(EXAMPLE_RUN_ANSWER);
    expect(solver.policy.id).toBe('run');
    expect(solver.policy.program.mode).toBe('RUN');
    expect(solver.policy.program.length).toBe(8);
    expect(solver.policy.program.length).toBeLessThanOrEqual(MAX_SPRINGSCRIPT_INSTRUCTIONS);
  });

  it('evaluates J = !(A && B && C) && D && (E || H) across all 512 sensor windows', () => {
    for (let mask = 0; mask < 512; mask += 1) {
      const s = buildSensorWindowFromMask(mask);
      const evaluation = solver.policy.program.evaluate(s);
      const expectedT = s.E || s.H;
      const expectedJ = !(s.A && s.B && s.C) && s.D && expectedT;
      expect(evaluation.registerT).toBe(expectedT);
      expect(evaluation.registerJ).toBe(expectedJ);
      expect(evaluation.steps.length).toBe(8);
    }
  });

  it('matches backward-DP survivability across all 512 9-bit hull strips', () => {
    let solvable = 0;
    let unsolvable = 0;
    for (let mask = 0; mask < 512; mask += 1) {
      let suffix = '';
      for (let i = 0; i < 9; i += 1) {
        suffix += ((mask >> i) & 1) === 1 ? '#' : '.';
      }
      const hull = `#####${suffix}`;
      const expected = isHullSolvableByDp(hull);
      expect(simulateHullCrossing(hull, solver.policy.program).crossed).toBe(expected);
      if (expected) solvable += 1;
      else unsolvable += 1;
    }
    expect(solvable).toBeGreaterThan(0);
    expect(unsolvable).toBeGreaterThan(0);
  });

  it('defers jumping on the Part 2 trap hull until H is safe', () => {
    const sim = simulateHullCrossing('#####.#.##...####', solver.policy.program);
    expect(sim.crossed).toBe(true);
    const tickAt2 = sim.ticks[2]!;
    expect(tickAt2.position).toBe(2);
    expect(tickAt2.nextPosition).toBe(3);
    expect(tickAt2.evaluation.registerJ).toBe(false);
    const tickAt4 = sim.ticks[4]!;
    expect(tickAt4.position).toBe(4);
    expect(tickAt4.nextPosition).toBe(8);
  });

  it('produces full and bounded RUN trace frames preserving first and last frames', () => {
    const program = solver.parse(EXAMPLE_SPRINGDROID_PROGRAM);
    const full = solver.trace(program);
    const bounded = solver.trace(program, { maxSteps: 10 });
    expect(bounded.length).toBe(10);
    expect(bounded[0]?.stepIndex).toBe(full[0]?.stepIndex);
    expect(bounded[9]?.stepIndex).toBe(full[full.length - 1]?.stepIndex);
    expect(bounded[0]?.mode).toBe('RUN');
    expect(bounded[0]?.crossed).toBe(true);
    expect(bounded[9]?.hullDamage).toBe(EXAMPLE_RUN_ANSWER);
  });

  it('rejects empty Intcode input', () => {
    expect(() => solver.parse('')).toThrow();
  });

  it('rejects non-numeric Intcode input', () => {
    expect(() => solver.parse('1,bad,99')).toThrow();
  });

  it('rejects halted Intcode program without hull damage output', () => {
    expect(() => solver.solve(solver.parse('99'))).toThrow(/did not report/);
  });

  it('rejects zero maxSteps in trace options with RangeError', () => {
    const program = solver.parse(EXAMPLE_SPRINGDROID_PROGRAM);
    expect(() => solver.trace(program, { maxSteps: 0 })).toThrow(RangeError);
  });
});
