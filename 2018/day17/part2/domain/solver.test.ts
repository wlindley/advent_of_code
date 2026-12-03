import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'x=495, y=2..7',
  'y=7, x=495..501',
  'x=501, y=3..7',
  'x=498, y=2..4',
  'x=506, y=1..2',
  'x=498, y=10..13',
  'x=504, y=10..13',
  'y=13, x=498..504',
].join('\n');

describe('2018 Day 17 Part 2 solver', () => {
  it('counts retained settled water tiles and produces bounded trace frames', () => {
    expect(solver.mode).toBe('settled-only');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(29);

    const scan = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(scan, { maxSteps: 10 });
    expect(frames.length).toBeGreaterThan(0);
    expect(frames[frames.length - 1]!.settledCount).toBe(29);
  });

  it('rejects malformed ground scans', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
