import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day09 part2 manifest', () => {
  it('exposes metadata, visualizer, and solves the 10x10 example to 2663193', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(9);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe('Peaceful Parlor');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleAnswer).toBe('2663193');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
