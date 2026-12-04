import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 11 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(11);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Corporate Policy');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/11');
    expect(manifest.exampleInput).toBe('abcdefgh');
    expect(manifest.exampleAnswer).toBe('abcdffaa');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
