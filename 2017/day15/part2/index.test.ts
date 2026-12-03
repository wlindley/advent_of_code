import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 15 Part 2 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(15);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Dueling Generators');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/15#part2');
    expect(manifest.exampleAnswer).toBe('309');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
