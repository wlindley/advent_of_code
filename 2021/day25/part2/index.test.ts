import { describe, expect, it } from 'vitest';
import { manifest } from './index';

describe('2021 Day 25 Part 2 manifest', () => {
  it('exposes valid metadata and solves the 49-star finale example', () => {
    expect(manifest.meta.year).toBe(2021);
    expect(manifest.meta.day).toBe(25);
    expect(manifest.meta.part).toBe(2);
    const parsed = manifest.solver.parse(manifest.exampleInput);
    expect(String(manifest.solver.solve(parsed))).toBe(manifest.exampleAnswer);
    expect(typeof manifest.Visualizer).toBe('function');
  });
});
