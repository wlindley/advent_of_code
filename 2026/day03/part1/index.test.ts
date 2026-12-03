import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day03 part1 manifest', () => {
  it('exposes metadata, visualizer, and solves the official 5-square example', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(3);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Foggy Forest');
    expect(manifest.Visualizer).toBeTypeOf('function');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
