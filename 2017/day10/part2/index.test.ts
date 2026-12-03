import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 10 Part 2 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(10);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Knot Hash');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/10#part2');
    expect(manifest.exampleAnswer).toBe('33efeb34ea91902bb2f59c9920caa6cd');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
