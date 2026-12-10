import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day10 part2 manifest', () => {
  it('exposes metadata, visualizer, and solves the 3-region example to 11424', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(10);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Icy Expanse');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleAnswer).toBe('11424');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
