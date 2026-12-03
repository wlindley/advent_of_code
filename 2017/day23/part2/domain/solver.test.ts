import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'set b 6', 'set c b', 'jnz a 2', 'jnz 1 5', 'mul b 2', 'sub b -1', 'set c b', 'sub c -12',
  'set f 1', 'set d 2', 'set e 2', 'set g d', 'mul g e', 'sub g b', 'jnz g 2', 'set f 0',
  'sub e -1', 'set g e', 'sub g b', 'jnz g -8', 'sub d -1', 'set g d', 'sub g b', 'jnz g -13',
  'jnz f 2', 'sub h -1', 'set g b', 'sub g c', 'jnz g 2', 'jnz 1 3', 'sub b -2', 'jnz 1 -23',
].join('\n');

describe('2017 Day 23 Part 2 solver', () => {
  it('computes final register h = 3 (composites in 13..25 step 2) on the example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('release');
    expect(solver.solve(parsed)).toBe(3n);
  });

  it('produces bounded trace frames ending with register h = 3 and factorization history', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    const last = frames[frames.length - 1]!;
    expect(last.registers.h).toBe(3n);
    expect(last.recentChecks.length).toBeGreaterThan(0);
  });
});
