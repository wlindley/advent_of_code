import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const OFFICIAL_EXAMPLE = [
  'rect 3x2',
  'rotate column x=1 by 1',
  'rotate row y=0 by 4',
  'rotate column x=1 by 1',
].join('\n');

describe('2016 Day 8 Part 1 solver', () => {
  it('configures 50x6 lit-count mode and solves the official 4-step example to 6', () => {
    expect(solver.mode).toBe('lit-count');
    expect(solver.width).toBe(50);
    expect(solver.height).toBe(6);

    const result = executeSolver(solver, OFFICIAL_EXAMPLE);
    expect(result.answer).toBe(6);
  });

  it('produces initial blank frame plus 4 instruction trace frames', () => {
    const parsed = solver.parse(OFFICIAL_EXAMPLE);
    const frames = solver.trace(parsed);
    expect(frames).toHaveLength(5);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.litCount).toBe(0);
    expect(frames[4]!.step).toBe(4);
    expect(frames[4]!.litCount).toBe(6);
    expect(frames[4]!.decodedPreview).toBe('??        ');
  });
});
