import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 2 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(2);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('I Was Told There Would Be No Math');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/2');
    expect(manifest.exampleInput).toBe('2x3x4\n1x1x10');
    expect(manifest.exampleAnswer).toBe('101');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
