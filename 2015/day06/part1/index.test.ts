import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 6 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing 3-line example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(6);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Probably a Fire Hazard');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/6');
    expect(manifest.exampleAnswer).toBe('998996');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
