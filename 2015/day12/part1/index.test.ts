import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 12 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(12);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('JSAbacusFramework.io');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/12');
    expect(manifest.exampleInput).toBe('[1,{"c":"red","b":2},3,{"a":4,"d":-1}]');
    expect(manifest.exampleAnswer).toBe('9');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
