import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 17 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(17);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Spinlock');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/17');
    expect(manifest.exampleInput).toBe('3');
    expect(manifest.exampleAnswer).toBe('638');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
