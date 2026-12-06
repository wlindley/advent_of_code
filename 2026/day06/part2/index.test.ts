import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day06 part2 manifest', () => {
  it('exposes metadata, visualizer, and solves the 3x3 example to 12,22', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(6);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Obscured Airfield');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleAnswer).toBe('12,22');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
