import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 19 Part 2 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(19);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Medicine for Rudolph');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/19#part2');
    expect(manifest.exampleAnswer).toBe('6');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
