import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2026 day07 part1 manifest', () => {
  it('exposes metadata, visualizer, and solves the example to 10185,13797', () => {
    expect(manifest.meta.year).toBe(2026);
    expect(manifest.meta.day).toBe(7);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Lava Flows');
    expect(manifest.Visualizer).toBeTypeOf('function');
    expect(manifest.exampleAnswer).toBe('10185,13797');

    const execution = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(execution.answer)).toBe(manifest.exampleAnswer);
  });
});
