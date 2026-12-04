import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2015 Day 22 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing synthetic example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(22);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Wizard Simulator 20XX');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2015/day/22');
    expect(manifest.exampleInput).toBe('Hit Points: 48\nDamage: 9');
    expect(manifest.exampleAnswer).toBe('847');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
