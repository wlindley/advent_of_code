import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { ScramblerSolver } from './scrambler';

const EXAMPLE_PROGRAM = [
  'swap position 4 with position 0',
  'swap letter d with letter b',
  'reverse positions 0 through 4',
  'rotate left 1 step',
  'move position 1 to position 4',
  'move position 3 to position 0',
  'rotate based on position of letter b',
  'rotate based on position of letter d',
].join('\n');

const ALL_OPS_PROGRAM = [
  'swap position 1 with position 6',
  'swap letter c with letter h',
  'rotate left 3 steps',
  'rotate right 5 steps',
  'rotate based on position of letter a',
  'rotate based on position of letter g',
  'reverse positions 2 through 6',
  'move position 5 to position 1',
  'move position 0 to position 7',
].join('\n');

describe('2016 Day 21 ScramblerSolver', () => {
  it('solves the official 5-letter example forward to decab', () => {
    const solver = new ScramblerSolver('abcde', 'forward');
    const result = executeSolver(solver, EXAMPLE_PROGRAM);
    expect(result.answer).toBe('decab');
  });

  it('round-trips forward and reverse across all six operation types on 8-letter seeds', () => {
    const forward = new ScramblerSolver('abcdefgh', 'forward');
    const parsedAll = forward.parse(ALL_OPS_PROGRAM);
    const scrambled = forward.solve(parsedAll);

    const reverse = new ScramblerSolver(scrambled, 'reverse');
    expect(reverse.solve(reverse.parse(ALL_OPS_PROGRAM))).toBe('abcdefgh');

    const exForward = forward.solve(forward.parse(EXAMPLE_PROGRAM));
    expect(new ScramblerSolver(exForward, 'reverse').solve(forward.parse(EXAMPLE_PROGRAM))).toBe(
      'abcdefgh',
    );
  });

  it('records trace frames with changedIndices in both forward and reverse modes', () => {
    const forward = new ScramblerSolver('abcde', 'forward');
    const input = forward.parse('swap position 0 with position 4\nrotate left 1 step');
    const fwdFrames = forward.trace(input);

    expect(fwdFrames).toHaveLength(3);
    expect(fwdFrames[0]).toEqual({
      stepIndex: 0,
      operationIndex: null,
      totalOperations: 2,
      operationText: 'Initial seed (forward)',
      before: 'abcde',
      after: 'abcde',
      changedIndices: [],
    });
    expect(fwdFrames[1]).toEqual({
      stepIndex: 1,
      operationIndex: 0,
      totalOperations: 2,
      operationText: 'swap position 0 with position 4',
      before: 'abcde',
      after: 'ebcda',
      changedIndices: [0, 4],
    });
    expect(fwdFrames[2]).toEqual({
      stepIndex: 2,
      operationIndex: 1,
      totalOperations: 2,
      operationText: 'rotate left 1 step',
      before: 'ebcda',
      after: 'bcdae',
      changedIndices: [0, 1, 2, 3, 4],
    });

    const reverse = new ScramblerSolver('bcdae', 'reverse');
    const revFrames = reverse.trace(input);
    expect(revFrames).toHaveLength(3);
    expect(revFrames[1]?.operationIndex).toBe(1);
    expect(revFrames[1]?.operationText).toBe('invert: rotate left 1 step');
    expect(revFrames[2]?.after).toBe('abcde');
  });

  it('downsamples trace frames via maxSteps and validates inputs', () => {
    const solver = new ScramblerSolver('abcdefgh', 'forward');
    const input = solver.parse(ALL_OPS_PROGRAM);

    const sampled = solver.trace(input, { maxSteps: 4 });
    expect(sampled).toHaveLength(4);
    expect(sampled[0]?.stepIndex).toBe(0);
    expect(sampled[3]?.stepIndex).toBe(9);

    const single = solver.trace(input, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]?.stepIndex).toBe(9);

    expect(() => solver.trace(input, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(input, { maxSteps: 1.5 })).toThrow(RangeError);
    expect(() => new ScramblerSolver('', 'forward')).toThrow(RangeError);
  });
});
