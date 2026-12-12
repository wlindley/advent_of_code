import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day12 part2 manifest', () => {
  it('exposes finale metadata, canopy visualizer, and solves example input 23 to 0', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(12);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Unfathomable Workshop');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleInput).toBe('23');
    expect(manifest.exampleAnswer).toBe('0');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
