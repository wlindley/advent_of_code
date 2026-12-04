import { describe, expect, it } from 'vitest';
import { solver, TOTAL_2015_STARS } from './index';

describe('2015 Day 25 Part 2 — Start the Weather Machine Finale', () => {
  it('verifies 49 prerequisite stars and emits a 50-star illumination trace', () => {
    expect(TOTAL_2015_STARS).toBe(50);
    expect(solver.parse('49')).toBe(49);
    expect(solver.parse('row 6, column 6')).toBe(49);
    expect(solver.solve(49)).toBe(0);
    expect(() => solver.solve(48)).toThrow(/Need 49 stars/);

    const full = solver.trace(49);
    expect(full).toHaveLength(50);
    expect(full[0]?.litStars).toBe(1);
    expect(full[49]?.litStars).toBe(50);
    expect(full[49]?.isComplete).toBe(true);

    const sampled = solver.trace(49, { maxSteps: 10 });
    expect(sampled).toHaveLength(10);
    expect(sampled[9]?.isComplete).toBe(true);
    expect(() => solver.trace(49, { maxSteps: 0 })).toThrow(RangeError);
  });
});
