import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2018 Day 22 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2018);
    expect(manifest.meta.day).toBe(22);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Mode Maze');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2018/day/22');
    expect(manifest.exampleInput).toBe('depth: 510\ntarget: 10,10');
    expect(manifest.exampleAnswer).toBe('114');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
