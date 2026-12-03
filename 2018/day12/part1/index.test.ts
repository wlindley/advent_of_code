import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2018 Day 12 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2018);
    expect(manifest.meta.day).toBe(12);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Subterranean Sustainability');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2018/day/12');
    expect(manifest.exampleAnswer).toBe('325');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
