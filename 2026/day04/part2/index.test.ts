import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day04 part2 manifest', () => {
  it('exposes metadata, visualizer, and solves the 14-line example to 16', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(4);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Perilous Pier');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleAnswer).toBe('16');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
