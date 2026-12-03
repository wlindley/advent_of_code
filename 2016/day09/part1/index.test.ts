import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2016 Day 9 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(9);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Explosives in Cyberspace');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/9');
    expect(manifest.exampleInput).toBe('X(8x2)(3x3)ABCY');
    expect(manifest.exampleAnswer).toBe('18');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
