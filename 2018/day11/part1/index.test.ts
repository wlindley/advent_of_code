import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2018 Day 11 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2018);
    expect(manifest.meta.day).toBe(11);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Chronal Charge');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2018/day/11');
    expect(manifest.exampleInput).toBe('18');
    expect(manifest.exampleAnswer).toBe('33,45');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
