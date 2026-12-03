import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2018 Day 12 Part 2 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2018);
    expect(manifest.meta.day).toBe(12);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Subterranean Sustainability');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2018/day/12#part2');
    expect(manifest.exampleAnswer).toBe('999999999374');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
