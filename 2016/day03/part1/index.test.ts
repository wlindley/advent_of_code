import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

const EXPECTED_EXAMPLE = [
  '101 301 501',
  '102 302 502',
  '103 303 503',
  '201 401 601',
  '202 402 602',
  '203 403 603',
].join('\n');

describe('2016 Day 3 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(3);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Squares With Three Sides');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/3');
    expect(manifest.exampleInput).toBe(EXPECTED_EXAMPLE);
    expect(manifest.exampleAnswer).toBe('3');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
