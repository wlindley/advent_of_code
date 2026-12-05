import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day05 part2 manifest', () => {
  it('exposes metadata, visualizer, and solves the example to 35332647', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(5);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Rhythmic Factory');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleAnswer).toBe('35332647');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
