import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_SEAFLOOR_INPUT } from '../../shared';
import { solvePart1, solver } from './index';

function referenceStep(grid: string[][]): { readonly moved: boolean; readonly next: string[][] } {
  const height = grid.length;
  const width = grid[0]!.length;
  let moved = false;
  const afterEast = grid.map((row) => [...row]);
  for (let r = 0; r < height; r += 1) {
    for (let c = 0; c < width; c += 1) {
      const nc = (c + 1) % width;
      if (grid[r]![c] === '>' && grid[r]![nc] === '.') {
        afterEast[r]![c] = '.';
        afterEast[r]![nc] = '>';
        moved = true;
      }
    }
  }
  const afterSouth = afterEast.map((row) => [...row]);
  for (let r = 0; r < height; r += 1) {
    const nr = (r + 1) % height;
    for (let c = 0; c < width; c += 1) {
      if (afterEast[r]![c] === 'v' && afterEast[nr]![c] === '.') {
        afterSouth[r]![c] = '.';
        afterSouth[nr]![c] = 'v';
        moved = true;
      }
    }
  }
  return { moved, next: afterSouth };
}

function referenceDeadlockStep(raw: string): number | null {
  let grid = raw.split('\n').map((line) => [...line]);
  for (let step = 1; step <= 1000; step += 1) {
    const res = referenceStep(grid);
    if (!res.moved) return step;
    grid = res.next;
  }
  return null;
}

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('2021 Day 25 Part 1 solver', () => {
  it('solves and traces the official example via executeSolver and solvePart1', () => {
    const execution = executeSolver(solver, EXAMPLE_SEAFLOOR_INPUT);
    expect(String(execution.answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(solvePart1(solver.parse(EXAMPLE_SEAFLOOR_INPUT))).toBe(58);

    const parsed = solver.parse(EXAMPLE_SEAFLOOR_INPUT);
    const trace = solver.trace?.(parsed, { maxSteps: 6 });
    expect(trace).toHaveLength(6);
    expect(trace?.[0]?.step).toBe(0);
    expect(trace?.[5]?.step).toBe(58);
  });

  it('matches an independent 2D string[][] oracle across 30 seeded halting grids', () => {
    const rand = createPrng(20211225);
    let tested = 0;
    while (tested < 30) {
      const width = 4 + Math.floor(rand() * 8);
      const height = 4 + Math.floor(rand() * 8);
      const rows = Array.from({ length: height }, () =>
        Array.from({ length: width }, () => {
          const p = rand();
          return p < 0.35 ? '>' : p < 0.7 ? 'v' : '.';
        }).join(''),
      );
      const raw = rows.join('\n');
      const expected = referenceDeadlockStep(raw);
      if (expected === null) continue;
      expect(solver.solve(solver.parse(raw))).toBe(expected);
      tested += 1;
    }
  });
});
