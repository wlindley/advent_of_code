import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART2_EXAMPLE = [
  'abcde fghij',
  'abcde xyz ecdab',
  'a ab abc abd abf abj',
  'iiii oiii ooii oooi oooo',
  'oiii ioii iioi iiio',
].join('\n');

describe('2017 Day 4 Part 2 solver', () => {
  it('solves all official Part 2 anagram examples via executeSolver', () => {
    expect(solver.mode).toBe('anagram-canonical');
    expect(executeSolver(solver, PART2_EXAMPLE).answer).toBe(3);
  });

  it('produces bounded anagram audit trace frames', () => {
    const parsed = solver.parse(PART2_EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.validCount).toBe(3);
    expect(frames[3]!.invalidCount).toBe(2);
  });
});
