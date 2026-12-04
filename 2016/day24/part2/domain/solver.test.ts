import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  '###########',
  '#0.1.....2#',
  '#.#######.#',
  '#4.......3#',
  '###########',
].join('\n');

describe('2016 Day 24 Part 2 solver', () => {
  it('solves the official example round-trip tour in 20 steps', () => {
    const result = executeSolver(solver, EXAMPLE);
    expect(result.answer).toBe('20');
    expect(solver.policy.mode).toBe('return-origin');
    expect(solver.policy.returnToOrigin).toBe(true);
  });

  it('produces trace frames ending back at origin POI 0 with all 5 POIs visited', () => {
    const map = solver.parse(EXAMPLE);
    const frames = solver.trace(map);
    expect(frames.length).toBe(21);
    expect(frames[frames.length - 1]!.visitedPoiIds.length).toBe(5);
    expect(frames[frames.length - 1]!.robotCell).toBe(frames[0]!.robotCell);
  });
});
