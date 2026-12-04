import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

const EXPECTED_EXAMPLE = [
  '###########',
  '#0.1.....2#',
  '#.#######.#',
  '#4.......3#',
  '###########',
].join('\n');

describe('2016 Day 24 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(24);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Air Duct Spelunking');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/24');
    expect(manifest.exampleInput).toBe(EXPECTED_EXAMPLE);
    expect(manifest.exampleAnswer).toBe('14');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
