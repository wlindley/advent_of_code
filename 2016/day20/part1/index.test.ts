import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2016 Day 20 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(20);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Firewall Rules');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/20');
    expect(manifest.exampleInput).toBe('5-8\n0-2\n4-7');
    expect(manifest.exampleAnswer).toBe('3');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
