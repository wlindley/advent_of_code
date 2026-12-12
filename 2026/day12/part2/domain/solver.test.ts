import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { TOTAL_2026_STARS, solver } from './index';

describe('2026 day12 part2 finale solver', () => {
  it('validates all 23 prior stars and returns 0', () => {
    expect(TOTAL_2026_STARS).toBe(24);
    expect(executeSolver(solver, '23').answer).toBe(0);
    expect(executeSolver(solver, 'Room "T":\n\nT\n\n#.#\n...\n#.#').answer).toBe(0);
  });

  it('rejects insufficient star counts and emits capped canopy traces', () => {
    expect(() => solver.solve(22)).toThrow(/Need 23 stars/);
    const full = solver.trace!(23);
    expect(full).toHaveLength(24);
    expect(full[23]!.isComplete).toBe(true);
    const capped = solver.trace!(23, { maxSteps: 4 });
    expect(capped).toHaveLength(4);
    expect(capped[3]!.litStars).toBe(24);
  });
});
