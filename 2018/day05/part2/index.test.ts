import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2018 Day 5 Part 2 manifest', () => {
  it('wires metadata, example input/answer, solver, and visualizer', () => {
    expect(manifest.meta.year).toBe(2018);
    expect(manifest.meta.day).toBe(5);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Alchemical Reduction');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2018/day/5#part2');
    expect(manifest.exampleAnswer).toBe('4');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
