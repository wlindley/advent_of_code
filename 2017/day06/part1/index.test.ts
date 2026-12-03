import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 6 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(6);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Memory Reallocation');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/6');
    expect(manifest.exampleInput).toBe('0 2 7 0');
    expect(manifest.exampleAnswer).toBe('5');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
