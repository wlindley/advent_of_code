import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

const EXPECTED_EXAMPLE = [
  'aaaaa-bbb-z-y-x-123[abxyz]',
  'a-b-c-d-e-f-g-h-987[abcde]',
  'not-a-real-room-404[oarel]',
  'totally-real-room-200[decoy]',
].join('\n');

describe('2016 Day 4 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(4);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Security Through Obscurity');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/4');
    expect(manifest.exampleInput).toBe(EXPECTED_EXAMPLE);
    expect(manifest.exampleAnswer).toBe('1514');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
