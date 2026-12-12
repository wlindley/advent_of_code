import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day12 part1 manifest', () => {
  it('exposes metadata, visualizer, and solves the official example to 19472200', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(12);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Unfathomable Workshop');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleAnswer).toBe('19472200');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
