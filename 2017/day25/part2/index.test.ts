import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 25 Part 2 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(25);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('The Halting Problem');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/25#part2');
    expect(manifest.exampleAnswer).toBe('0');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
