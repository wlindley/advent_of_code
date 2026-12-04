import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 10 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(10);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Elves Look, Elves Say');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/10');
    expect(manifest.exampleInput).toBe('1');
    expect(manifest.exampleAnswer).toBe('82350');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
