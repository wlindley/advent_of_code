import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 14 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(14);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Disk Defragmentation');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/14');
    expect(manifest.exampleInput).toBe('flqrgnkx');
    expect(manifest.exampleAnswer).toBe('8108');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
