import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 Day 2 Part 2 manifest', () => {
  it('exposes complete metadata, visualizer, and verified example answer', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(2);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Fulminating Farmland');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2026/day/2#part2');
    expect(typeof manifest.Visualizer).toBe('function');
    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
    expect(manifest.exampleAnswer).toBe('32');
  });
});
