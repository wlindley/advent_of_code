import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'eedadn',
  'drvtee',
  'eandsr',
  'raavrd',
  'atevrs',
  'tsrnev',
  'sdttsa',
  'rasrtv',
  'nssdts',
  'ntnada',
  'svetve',
  'tesnvt',
  'vntsnd',
  'vrdear',
  'dvrsen',
  'enarar',
].join('\n');

describe('2016 Day 6 Part 1 solver', () => {
  it('uses most-common mode, solves the official example, and produces column trace frames', () => {
    expect(solver.mode).toBe('most-common');
    const lines = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(lines)).toBe('easter');

    const frames = solver.trace(lines);
    expect(frames).toHaveLength(6);
    expect(frames[0]!.selectedChar).toBe('e');
    expect(frames[5]!.decodedSoFar).toBe('easter');
  });
});
