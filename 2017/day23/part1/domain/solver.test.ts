import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'set b 6',
  'set c b',
  'jnz a 2',
  'jnz 1 5',
  'mul b 2',
  'sub b -1',
  'set c b',
  'sub c -12',
  'set f 1',
  'set d 2',
  'set e 2',
  'set g d',
  'mul g e',
  'sub g b',
  'jnz g 2',
  'set f 0',
  'sub e -1',
  'set g e',
  'sub g b',
  'jnz g -8',
  'sub d -1',
  'set g d',
  'sub g b',
  'jnz g -13',
  'jnz f 2',
  'sub h -1',
  'set g b',
  'sub g c',
  'jnz g 2',
  'jnz 1 3',
  'sub b -2',
  'jnz 1 -23',
].join('\n');

describe('2017 Day 23 Part 1 solver', () => {
  it('solves the 32-line example to 16n in debug mode', () => {
    const program = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('debug');
    expect(solver.solve(program)).toBe(16n);
  });

  it('produces bounded debug trace frames ending halted with mulCount 16n', () => {
    const program = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(program, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.mode).toBe('debug');
    expect(frames[9]!.halted).toBe(true);
    expect(frames[9]!.mulCount).toBe(16n);
  });
});
