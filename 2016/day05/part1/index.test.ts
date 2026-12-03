import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2016 Day 5 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(5);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('How About a Nice Game of Chess?');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/5');
    expect(manifest.exampleInput).toBe('abc');
    expect(manifest.exampleAnswer).toBe('18f47a30');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  }, 60_000);
});
