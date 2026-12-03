import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

const EXPECTED_EXAMPLE = [
  'cpy 41 a',
  'inc a',
  'inc a',
  'dec a',
  'jnz a 2',
  'dec a',
].join('\n');

describe('2016 Day 12 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(12);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe("Leonardo's Monorail");
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/12');
    expect(manifest.exampleInput).toBe(EXPECTED_EXAMPLE);
    expect(manifest.exampleAnswer).toBe('42');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
