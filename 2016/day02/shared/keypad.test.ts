import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  BathroomSecuritySolver,
  DIAMOND_KEYPAD,
  STANDARD_KEYPAD,
  decodeBathroomCode,
} from './keypad';
import { parseKeypadLines } from './parser';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

const EXAMPLE_INPUT = 'ULL\nRRDDD\nLURDL\nUUUUD';

describe('keypad layouts', () => {
  it('defines frozen STANDARD_KEYPAD (3x3) starting at 5 (1, 1)', () => {
    expect(STANDARD_KEYPAD.mode).toBe('standard-3x3');
    expect(STANDARD_KEYPAD.rows).toBe(3);
    expect(STANDARD_KEYPAD.cols).toBe(3);
    expect(STANDARD_KEYPAD.startPos).toEqual({ row: 1, col: 1 });
    expect(STANDARD_KEYPAD.cells[1]![1]).toBe('5');
    expect(Object.isFrozen(STANDARD_KEYPAD)).toBe(true);
    expect(Object.isFrozen(STANDARD_KEYPAD.cells)).toBe(true);
  });

  it('defines frozen DIAMOND_KEYPAD (5x5) starting at 5 (2, 0)', () => {
    expect(DIAMOND_KEYPAD.mode).toBe('diamond-5x5');
    expect(DIAMOND_KEYPAD.rows).toBe(5);
    expect(DIAMOND_KEYPAD.cols).toBe(5);
    expect(DIAMOND_KEYPAD.startPos).toEqual({ row: 2, col: 0 });
    expect(DIAMOND_KEYPAD.cells[2]![0]).toBe('5');
    expect(DIAMOND_KEYPAD.cells[0]![0]).toBeNull();
    expect(DIAMOND_KEYPAD.cells[4]![2]).toBe('D');
    expect(Object.isFrozen(DIAMOND_KEYPAD)).toBe(true);
  });
});

describe('decodeBathroomCode', () => {
  it('solves official example on STANDARD_KEYPAD -> 1985', () => {
    const lines = parseKeypadLines(EXAMPLE_INPUT);
    expect(decodeBathroomCode(lines, STANDARD_KEYPAD)).toBe('1985');
  });

  it('solves official example on DIAMOND_KEYPAD -> 5DB3', () => {
    const lines = parseKeypadLines(EXAMPLE_INPUT);
    expect(decodeBathroomCode(lines, DIAMOND_KEYPAD)).toBe('5DB3');
  });

  it('ignores blocked moves in all 4 directions on STANDARD_KEYPAD', () => {
    // From 5: U->2, U(blocked)->2, L->1, L(blocked)->1, D->4, D->7, D(blocked)->7, R->8, R->9, R(blocked)->9
    const lines = parseKeypadLines('UU\nLL\nDDD\nRRR');
    expect(decodeBathroomCode(lines, STANDARD_KEYPAD)).toBe('2179');
  });

  it('ignores blocked moves into null cells and outer bounds on DIAMOND_KEYPAD', () => {
    // From 5 (2,0): U(blocked)->5, L(blocked)->5, D(blocked)->5, R->6, U->2, U(blocked)->2, R->3, R->4, R(blocked)->4, D->8, D->C, D(blocked)->C
    const lines = parseKeypadLines('ULD\nRUU\nRRR\nDDD');
    expect(decodeBathroomCode(lines, DIAMOND_KEYPAD)).toBe('524C');
  });
});

describe('BathroomSecuritySolver', () => {
  const stdSolver = new BathroomSecuritySolver(STANDARD_KEYPAD);
  const diamondSolver = new BathroomSecuritySolver(DIAMOND_KEYPAD);

  it('exposes mode, parse, and solve via executeSolver', () => {
    expect(stdSolver.mode).toBe('standard-3x3');
    expect(diamondSolver.mode).toBe('diamond-5x5');
    expect(executeSolver(stdSolver, EXAMPLE_INPUT).answer).toBe('1985');
    expect(executeSolver(diamondSolver, EXAMPLE_INPUT).answer).toBe('5DB3');
  });

  it('emits per-move trace frames with blocked and button-press states', () => {
    const lines = stdSolver.parse('UU\nL\nD\nR');
    const frames = stdSolver.trace(lines);
    // 1 start + 2 + 1 + 1 + 1 = 6 frames
    expect(frames).toHaveLength(6);
    expect(frames[0]).toMatchObject({
      step: 0,
      totalSteps: 5,
      mode: 'standard-3x3',
      lineIndex: -1,
      moveIndex: -1,
      lastMove: null,
      wasBlocked: false,
      currentPos: { row: 1, col: 1 },
      currentKey: '5',
      codeSoFar: '',
      justPressed: false,
    });
    expect(frames[0]!.summary).toContain('Start');

    // Step 1: U -> 2 (not blocked, not pressed)
    expect(frames[1]).toMatchObject({
      step: 1,
      lineIndex: 0,
      moveIndex: 0,
      lastMove: 'U',
      wasBlocked: false,
      currentKey: '2',
      codeSoFar: '',
      justPressed: false,
    });
    // Step 2: U -> 2 (blocked AND justPressed!)
    expect(frames[2]).toMatchObject({
      step: 2,
      lineIndex: 0,
      moveIndex: 1,
      lastMove: 'U',
      wasBlocked: true,
      currentKey: '2',
      codeSoFar: '2',
      justPressed: true,
    });
    expect(frames[2]!.summary).toContain('blocked');
    expect(frames[2]!.summary).toContain('press 2');

    // Step 5: R -> 5 (code 2145)
    expect(frames[5]!.codeSoFar).toBe('2145');
    expect(frames[5]!.justPressed).toBe(true);
  });

  it('tracks blocked non-press moves and respects trace options', () => {
    const lines = stdSolver.parse('UUD');
    const frames = stdSolver.trace(lines, {});
    expect(frames).toHaveLength(4);
    expect(frames[2]!.wasBlocked).toBe(true);
    expect(frames[2]!.justPressed).toBe(false);
    expect(frames[2]!.summary).toContain('blocked');

    const sampled = stdSolver.trace(lines, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[1]!.step).toBe(3);

    const single = stdSolver.trace(lines, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.step).toBe(3);
    expect(single[0]!.codeSoFar).toBe('5');
  });

  it('caps default trace length at DEFAULT_MAX_TRACE_STEPS for long inputs', () => {
    const longLine = 'UDLR'.repeat(20);
    const frames = diamondSolver.trace(diamondSolver.parse(longLine));
    expect(frames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(frames[frames.length - 1]!.step).toBe(80);
    expect(frames[frames.length - 1]!.codeSoFar).toBe('6');
  });

  it.each([0, -1, 2.5])('rejects invalid maxSteps=%s', (maxSteps) => {
    const lines = stdSolver.parse('UD');
    expect(() => stdSolver.trace(lines, { maxSteps })).toThrow(RangeError);
  });
});
