import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { parseMainboard, type MainboardGrid } from './board';
import {
  DEFAULT_MAX_TRACE_STEPS,
  LOCAL_DEGREE_POLICY,
  MainboardSolver,
  type MainboardDeductionPolicy,
} from './solver';
import { computeBoardPrintTime } from './board';

const EX1_INPUT = ['...#..', '......', 'F...F.', 'L..7..', '......', '...#..'].join('\n');
const TINY_INPUT = ['F-7', '|#|', 'L-J'].join('\n');

describe('2026 day09 shared MainboardSolver', () => {
  it('solves Example 1 to 290521n using LOCAL_DEGREE_POLICY', () => {
    const solver = new MainboardSolver(LOCAL_DEGREE_POLICY);
    expect(Object.isFrozen(solver)).toBe(true);
    expect(executeSolver(solver, EX1_INPUT).answer).toBe(290521n);
  });

  it('produces complete and sampled deduction wave traces and validates maxSteps', () => {
    const solver = new MainboardSolver(LOCAL_DEGREE_POLICY);
    const board = solver.parse(EX1_INPUT);

    const full = solver.trace(board);
    expect(Object.isFrozen(full)).toBe(true);
    expect(full.length).toBeGreaterThan(1);
    expect(full[0]?.waveNumber).toBe(0);
    expect(full[0]?.newlyDeducedCount).toBe(0);
    expect(full.at(-1)?.printTimeSoFar).toBe(290521n);

    const sampled = solver.trace(board, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]?.waveNumber).toBe(0);
    expect(sampled.at(-1)?.printTimeSoFar).toBe(290521n);

    const single = solver.trace(parseMainboard(TINY_INPUT), { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]?.printTimeSoFar).toBe(50104n);

    expect(DEFAULT_MAX_TRACE_STEPS).toBeGreaterThan(0);
    expect(() => solver.trace(board, { maxSteps: 0 })).toThrow(/positive integer/i);
  });

  it('supports custom polymorphic MainboardDeductionPolicy instances', () => {
    const noopPolicy: MainboardDeductionPolicy = Object.freeze({
      metricLabel: 'Initial Print Time',
      deduce: (board: MainboardGrid) =>
        Object.freeze({
          tiles: board.cells,
          waves: Object.freeze([]),
          totalPrintTime: computeBoardPrintTime(board.cells, board.width, board.height),
        }),
    });
    const solver = new MainboardSolver(noopPolicy);
    expect(executeSolver(solver, TINY_INPUT).answer).toBe(50104n);
  });
});
