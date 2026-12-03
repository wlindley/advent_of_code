import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART1_EXAMPLE = [
  '/->-\\        ',
  '|   |  /----\\',
  '| /-+--+-\\  |',
  '| | |  | v  |',
  '\\-+-/  \\-+--/',
  '  \\------/   ',
].join('\n');

describe('2018 Day 13 Part 1 solver', () => {
  it('solves the official Part 1 first-crash example and produces bounded trace frames', () => {
    expect(solver.mode).toBe('first-crash');
    expect(solver.policyLabel).toBe('First Crash (Part 1)');
    expect(executeSolver(solver, PART1_EXAMPLE).answer).toBe('7,3');

    const track = solver.parse(PART1_EXAMPLE);
    const frames = solver.trace(track, { maxSteps: 8 });
    expect(frames).toHaveLength(8);
    expect(frames[frames.length - 1]!.target).toEqual({ x: 7, y: 3 });
  });

  it('rejects malformed track inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('>-')).toThrow(RangeError);
  });
});
