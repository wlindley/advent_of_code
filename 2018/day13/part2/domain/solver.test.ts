import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART2_EXAMPLE = [
  '/>-<\\  ',
  '|   |  ',
  '| /<+-\\',
  '| | | v',
  '\\>+</ |',
  '  |   ^',
  '  \\<->/',
].join('\n');

describe('2018 Day 13 Part 2 solver', () => {
  it('removes crashed carts mid-tick and locates the final surviving cart after its tick ends', () => {
    expect(solver.mode).toBe('last-survivor');
    expect(executeSolver(solver, PART2_EXAMPLE).answer).toBe('6,4');

    const track = solver.parse(PART2_EXAMPLE);
    const frames = solver.trace(track, { maxSteps: 10 });
    expect(frames.length).toBeGreaterThan(0);
    const last = frames[frames.length - 1]!;
    expect(last.carts.filter((c) => c.alive)).toHaveLength(1);
    expect(last.target).toMatchObject({ x: 6, y: 4 });
  });

  it('rejects malformed track input', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
