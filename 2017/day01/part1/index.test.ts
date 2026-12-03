import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

describe('2017 Day 1 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2017);
    expect(manifest.meta.day).toBe(1);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Inverse Captcha');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2017/day/1');
    expect(manifest.exampleInput).toBe('91212129');
    expect(manifest.exampleAnswer).toBe('9');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
