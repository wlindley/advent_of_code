import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  '#######',
  '#.G...#',
  '#...EG#',
  '#.#.#G#',
  '#..G#E#',
  '#.....#',
  '#######',
].join('\n');

describe('2018 Day 15 Part 2 solver', () => {
  it('finds minimum flawless Elf victory outcome and produces bounded trace with trials', () => {
    expect(solver.mode).toBe('flawless-elf');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(4988);

    const map = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(map, { maxSteps: 12 });
    expect(frames.length).toBeGreaterThan(0);
    const last = frames[frames.length - 1]!;
    expect(last.snapshot.elfDeaths).toBe(0);
    expect(last.snapshot.elfAttackPower).toBe(15);
    expect(last.snapshot.outcome).toBe(4988);
    expect(last.trials.length).toBeGreaterThan(0);
  });

  it('rejects malformed cavern maps', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
