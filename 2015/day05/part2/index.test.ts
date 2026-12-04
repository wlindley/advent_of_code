import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { solver } from './domain';
import { manifest } from './index';

describe('2015 Day 5 Part 2 manifest', () => {
  it('registers Part 2 metadata, solver, and visualizer', () => {
    expect(manifest.meta.year).toBe(2015);
    expect(manifest.meta.day).toBe(5);
    expect(manifest.meta.part).toBe(2);
    expect(manifest.meta.title).toBe("Doesn't He Have Intern-Elves For This?");
    expect(manifest.solver).toBe(solver);
    expect(manifest.Visualizer).toBeTypeOf('function');
  });

  it('solves the manifest example input to the documented answer', () => {
    expect(executeSolver(manifest.solver, manifest.exampleInput).answer).toBe(manifest.exampleAnswer);
  });
});
