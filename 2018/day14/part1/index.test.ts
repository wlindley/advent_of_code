import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2018 Day 14 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2018);
    expect(manifest.meta.day).toBe(14);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Chocolate Charts');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2018/day/14');
    expect(manifest.exampleInput).toBe('9');
    expect(manifest.exampleAnswer).toBe('5158916779');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
