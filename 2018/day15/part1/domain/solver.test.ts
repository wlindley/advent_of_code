import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART1_EXAMPLE = [
  '#######',
  '#.G...#',
  '#...EG#',
  '#.#.#G#',
  '#..G#E#',
  '#.....#',
  '#######',
].join('\n');

describe('2018 Day 15 Part 1 solver', () => {
  it('solves the official 7x7 combat example and generates bounded trace frames', () => {
    expect(solver.mode).toBe('standard');
    expect(solver.policyLabel).toBe('Standard Combat (AP 3)');
    expect(executeSolver(solver, PART1_EXAMPLE).answer).toBe(27730);

    const map = solver.parse(PART1_EXAMPLE);
    const defaultFrames = solver.trace(map);
    expect(defaultFrames.length).toBe(48);
    expect(defaultFrames[defaultFrames.length - 1]!.targetOutcome).toBe(27730);

    const cappedFrames = solver.trace(map, { maxSteps: 10 });
    expect(cappedFrames).toHaveLength(10);
    expect(cappedFrames[9]!.targetOutcome).toBe(27730);
  });

  it('rejects malformed cavern inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('###\n#.#\n###')).toThrow(SyntaxError);
  });
});
