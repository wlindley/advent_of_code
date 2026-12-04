import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 21 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(21);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('RPG Simulator 20XX');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/21');
    expect(manifest.exampleAnswer).toBe('91');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
