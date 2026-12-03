import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2018 Day 7 Part 2 manifest', () => {
  it('wires metadata, example input/answer, solver, and visualizer', () => {
    expect(manifest.meta.year).toBe(2018);
    expect(manifest.meta.day).toBe(7);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('The Sum of Its Parts');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2018/day/7#part2');
    expect(manifest.exampleAnswer).toBe('253');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
