import { describe, expect, it } from 'vitest';
import { parseTuringBlueprint } from './parser';
import { runTuringMachine, traceTuringMachine, TuringMachineSolver } from './turing';
import { DEFAULT_MAX_TRACE_STEPS, TAPE_WINDOW_RADIUS, type TuringBlueprint } from './types';

const OFFICIAL_EXAMPLE = [
  'Begin in state A.',
  'Perform a diagnostic checksum after 6 steps.',
  '',
  'In state A:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state B.',
  '  If the current value is 1:',
  '    - Write the value 0.',
  '    - Move one slot to the left.',
  '    - Continue with state B.',
  '',
  'In state B:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the left.',
  '    - Continue with state A.',
  '  If the current value is 1:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state A.',
].join('\n');

function oracleSetRun(bp: TuringBlueprint): number {
  const rules = new Map(bp.states.map((s) => [s.name, s]));
  const ones = new Set<number>();
  let state = bp.startState;
  let cursor = 0;
  for (let i = 0; i < bp.checksumSteps; i += 1) {
    const rule = rules.get(state)!;
    const bit = ones.has(cursor) ? 1 : 0;
    const branch = bit === 0 ? rule.onZero : rule.onOne;
    if (branch.writeValue === 1) {
      ones.add(cursor);
    } else {
      ones.delete(cursor);
    }
    cursor += branch.move;
    state = branch.nextState;
  }
  return ones.size;
}

const LEFT_RUNNER = [
  'Begin in state A.',
  'Perform a diagnostic checksum after 12 steps.',
  'In state A:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the left.',
  '    - Continue with state B.',
  '  If the current value is 1:',
  '    - Write the value 0.',
  '    - Move one slot to the left.',
  '    - Continue with state A.',
  'In state B:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the left.',
  '    - Continue with state A.',
  '  If the current value is 1:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state B.',
].join('\n');

const RIGHT_RUNNER = [
  'Begin in state A.',
  'Perform a diagnostic checksum after 12 steps.',
  'In state A:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state B.',
  '  If the current value is 1:',
  '    - Write the value 0.',
  '    - Move one slot to the right.',
  '    - Continue with state A.',
  'In state B:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state A.',
  '  If the current value is 1:',
  '    - Write the value 1.',
  '    - Move one slot to the left.',
  '    - Continue with state B.',
].join('\n');

describe('runTuringMachine & TuringMachineSolver', () => {
  it('solves the official 6-step example to 3 and verifies every step 0..6', () => {
    const solver = new TuringMachineSolver();
    const bp = solver.parse(OFFICIAL_EXAMPLE);
    expect(solver.solve(bp)).toBe(3);

    const frames = solver.trace(bp);
    expect(frames).toHaveLength(7);
    expect(frames.map((f) => [f.executedSteps, f.currentState, f.cursorPos, f.onesCount])).toEqual([
      [0, 'A', 0, 0],
      [1, 'B', 1, 1],
      [2, 'A', 0, 2],
      [3, 'B', -1, 1],
      [4, 'A', -2, 2],
      [5, 'B', -1, 3],
      [6, 'A', 0, 3],
    ]);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.totalSteps).toBe(6);
    expect(frames[6]!.windowBits).toHaveLength(2 * TAPE_WINDOW_RADIUS + 1);
    expect(frames[6]!.windowStartPos).toBe(-TAPE_WINDOW_RADIUS);
    expect(frames[6]!.windowBits[TAPE_WINDOW_RADIUS - 2]).toBe(1);
    expect(frames[6]!.windowBits[TAPE_WINDOW_RADIUS - 1]).toBe(1);
    expect(frames[6]!.windowBits[TAPE_WINDOW_RADIUS]).toBe(0);
    expect(frames[6]!.windowBits[TAPE_WINDOW_RADIUS + 1]).toBe(1);
  });

  it('doubles tape on left underflow and right overflow, matching large tape and Set oracle', () => {
    const leftBp = parseTuringBlueprint(LEFT_RUNNER);
    const rightBp = parseTuringBlueprint(RIGHT_RUNNER);
    const zigzagBp = parseTuringBlueprint(
      OFFICIAL_EXAMPLE.replace('after 6 steps.', 'after 250 steps.'),
    );

    for (const bp of [leftBp, rightBp, zigzagBp]) {
      const oracle = oracleSetRun(bp);
      expect(runTuringMachine(bp, 4)).toBe(oracle);
      expect(runTuringMachine(bp, 1024)).toBe(oracle);
    }

    const leftTrace = traceTuringMachine(leftBp, 13, 4);
    expect(leftTrace[leftTrace.length - 1]!.onesCount).toBe(oracleSetRun(leftBp));
    expect(leftTrace[leftTrace.length - 1]!.cursorPos).toBe(-12);

    const rightTrace = traceTuringMachine(rightBp, 13, 4);
    expect(rightTrace[rightTrace.length - 1]!.onesCount).toBe(oracleSetRun(rightBp));
    expect(rightTrace[rightTrace.length - 1]!.cursorPos).toBe(12);
  });

  it('rejects invalid initialTapeSize and maxSteps inputs', () => {
    const bp = parseTuringBlueprint(OFFICIAL_EXAMPLE);
    for (const badSize of [0, 2, -4, 5, 4.5, Number.NaN]) {
      expect(() => runTuringMachine(bp, badSize)).toThrow(RangeError);
    }
    const solver = new TuringMachineSolver();
    for (const badMax of [0, -1, 1.5]) {
      expect(() => solver.trace(bp, { maxSteps: badMax })).toThrow(RangeError);
    }
  });

  it('supports default options, empty options, maxSteps: 1, and checksumSteps > maxSteps', () => {
    const solver = new TuringMachineSolver();
    const bp100 = parseTuringBlueprint(OFFICIAL_EXAMPLE.replace('after 6 steps.', 'after 100 steps.'));

    const defaultFrames = solver.trace(bp100);
    expect(defaultFrames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultFrames[0]!.executedSteps).toBe(0);
    expect(defaultFrames[DEFAULT_MAX_TRACE_STEPS - 1]!.executedSteps).toBe(100);

    const emptyOptFrames = solver.trace(bp100, {});
    expect(emptyOptFrames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);

    const sampled = solver.trace(bp100, { maxSteps: 5 });
    expect(sampled.map((f) => f.executedSteps)).toEqual([0, 25, 50, 75, 100]);
    expect(sampled[4]!.onesCount).toBe(oracleSetRun(bp100));

    const single = solver.trace(bp100, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.step).toBe(0);
    expect(single[0]!.totalSteps).toBe(0);
    expect(single[0]!.executedSteps).toBe(100);
    expect(single[0]!.onesCount).toBe(oracleSetRun(bp100));
  });
});
