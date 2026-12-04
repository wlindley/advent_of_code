import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2016 Day 17 Part 2 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(17);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Two Steps Forward');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/17');
    expect(manifest.exampleInput).toBe('ihgpwlah');
    expect(manifest.exampleAnswer).toBe('370');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
