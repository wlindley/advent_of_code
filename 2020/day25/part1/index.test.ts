import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2020 Day 25 Part 1 manifest', () => {
  it('wires metadata, example input/answer, solver, and visualizer', () => {
    expect(manifest.meta.year).toBe(2020);
    expect(manifest.meta.day).toBe(25);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Combo Breaker');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2020/day/25');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
    expect(manifest.exampleAnswer).toBe('14897079');
  });
});
