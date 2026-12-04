import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 23 Part 2 manifest', () => {
  it('registers metadata and solves the Part 2 example', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(23);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Opening the Turing Lock');
    expect(manifest.Visualizer).toBeTypeOf('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(result.answer).toBe(manifest.exampleAnswer);
  });
});
