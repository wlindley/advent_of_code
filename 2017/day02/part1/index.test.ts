import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 2 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(2);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Corruption Checksum');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/2');
    expect(manifest.exampleInput).toBe('5 1 9 5\n7 5 3\n2 4 6 8');
    expect(manifest.exampleAnswer).toBe('18');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
