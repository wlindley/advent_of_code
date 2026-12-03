import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { manifest } from './index';

const EXPECTED_EXAMPLE = [
  'The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.',
  'The second floor contains a hydrogen generator.',
  'The third floor contains a lithium generator.',
  'The fourth floor contains nothing relevant.',
].join('\n');

describe('2016 Day 11 Part 1 manifest', () => {
  it('registers metadata, Visualizer, and passing example via executeSolver', () => {
    expect(manifest.meta.year).toBe(2016);
    expect(manifest.meta.day).toBe(11);
    expect(manifest.meta.part).toBe(1);
    expect(manifest.meta.title).toBe('Radioisotope Thermoelectric Generators');
    expect(manifest.meta.puzzleUrl).toBe('https://adventofcode.com/2016/day/11');
    expect(manifest.exampleInput).toBe(EXPECTED_EXAMPLE);
    expect(manifest.exampleAnswer).toBe('11');
    expect(typeof manifest.Visualizer).toBe('function');

    const result = executeSolver(manifest.solver, manifest.exampleInput);
    expect(String(result.answer)).toBe(manifest.exampleAnswer);
  });
});
