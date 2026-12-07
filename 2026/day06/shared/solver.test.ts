import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  AirfieldGridSolver,
  CENTER_LIGHT_POLICY,
  DEFAULT_MAX_TRACE_STEPS,
  type AirfieldGridPolicy,
} from './solver';
import type { UnfoldedLightGrid } from './unfold';

const EXAMPLE_INPUT = [
  '7-8',
  '6-9,8',
  '1-4,6',
  '5-7,6,2',
  '9-2,4',
  '3-1',
  '8-3',
].join('\n');

describe('2026 day06 shared airfield grid solver', () => {
  it('solves the 3x3 example with CENTER_LIGHT_POLICY to 6', () => {
    const solver = new AirfieldGridSolver(CENTER_LIGHT_POLICY);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('6');
  });

  it('produces complete and sampled unfolding traces with all four placement phases', () => {
    const solver = new AirfieldGridSolver(CENTER_LIGHT_POLICY);
    const graph = solver.parse(EXAMPLE_INPUT);

    const full = solver.trace(graph);
    expect(Object.isFrozen(full)).toBe(true);
    expect(full.length).toBe(9);
    expect(full[0]?.phase).toBe('corner');
    expect(full[1]?.phase).toBe('top-edge');
    expect(full[3]?.phase).toBe('left-edge');
    expect(full[4]?.phase).toBe('interior');
    expect(full.at(-1)?.placedCount).toBe(9);
    expect(full.at(-1)?.answerSoFar).toBe('6');

    const sampled = solver.trace(graph, { maxSteps: 4 });
    expect(sampled.length).toBe(4);
    expect(sampled[0]?.placedCount).toBe(1);
    expect(sampled.at(-1)?.placedCount).toBe(9);

    expect(DEFAULT_MAX_TRACE_STEPS).toBeGreaterThan(0);
    expect(() => solver.trace(graph, { maxSteps: 0 })).toThrow(/positive integer/i);
  });

  it('supports polymorphic AirfieldGridPolicy queries and highlights', () => {
    const cornerSumPolicy: AirfieldGridPolicy = Object.freeze({
      metricLabel: 'Corner Sum',
      evaluate: (grid: UnfoldedLightGrid) =>
        grid.corners.reduce((acc: bigint, id: string) => acc + BigInt(id), 0n).toString(),
      highlightCoords: (grid: UnfoldedLightGrid) => {
        const last = grid.side - 1;
        return Object.freeze([
          { row: 0, col: 0 },
          { row: 0, col: last },
          { row: last, col: 0 },
          { row: last, col: last },
        ]);
      },
    });
    const solver = new AirfieldGridSolver(cornerSumPolicy);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('16');
    expect(CENTER_LIGHT_POLICY.highlightCoords(
      solver.unfold(solver.parse(EXAMPLE_INPUT)),
    )).toEqual([{ row: 1, col: 1 }]);
  });
});
