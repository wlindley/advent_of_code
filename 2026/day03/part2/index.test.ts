import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 Day 3 Part 2 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(3);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Foggy Forest');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2026/day/3#part2');
    expect(manifest.exampleAnswer).toBe('6');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
