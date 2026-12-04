import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE = [
  '###########',
  '#0.1.....2#',
  '#.#######.#',
  '#4.......3#',
  '###########',
].join('\n');

describe('2016 Day 24 Part 1 solver', () => {
  it('solves the official example open tour in 14 steps', () => {
    const result = executeSolver(solver, EXAMPLE);
    expect(result.answer).toBe('14');
    expect(solver.policy.mode).toBe('open-tour');
    expect(solver.policy.returnToOrigin).toBe(false);
  });

  it('produces trace frames ending with all 5 POIs visited', () => {
    const map = solver.parse(EXAMPLE);
    const frames = solver.trace(map);
    expect(frames.length).toBe(15);
    expect(frames[frames.length - 1]!.visitedPoiIds.length).toBe(5);
  });
});
