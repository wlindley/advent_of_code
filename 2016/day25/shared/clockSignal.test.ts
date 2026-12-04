import { describe, expect, it } from 'vitest';
import { parseAssembunnyProgram } from '../../shared/assembunny';
import { ClockSignalSolver, evaluateClockCandidate } from './clockSignal';

// Computes d = a + 6 and emits LSB-first binary of d in an endless loop.
// Smallest alternating value is d = 10 (1010_2), so the lowest valid a is 4.
const BINARY_CLOCK_PROGRAM = [
  'cpy a d',
  'cpy 6 c',
  'inc d',
  'dec c',
  'jnz c -2',
  'cpy d a',
  'cpy a b',
  'cpy 0 a',
  'cpy 2 c',
  'jnz b 2',
  'jnz 1 6',
  'dec b',
  'dec c',
  'jnz c -4',
  'inc a',
  'jnz 1 -7',
  'dec c',
  'jnz c 3',
  'out 1',
  'jnz 1 2',
  'out 0',
  'jnz a -15',
  'jnz 1 -17',
].join('\n');

describe('ClockSignalSolver and evaluateClockCandidate', () => {
  it('solves synthetic binary clock program to a = 4 and proves cycle', () => {
    const solver = new ClockSignalSolver(20, 10_000, 64);
    const program = solver.parse(BINARY_CLOCK_PROGRAM);
    expect(solver.solve(program)).toBe('4');

    const c1 = evaluateClockCandidate(program, 1, 10_000, 64);
    expect(c1.valid).toBe(false);
    expect(c1.reason).toBe('mismatch');
    expect(c1.mismatchAt).toBe(0);
    expect(c1.outputs).toEqual([1]);

    const c2 = evaluateClockCandidate(program, 2, 10_000, 64);
    expect(c2.valid).toBe(false);
    expect(c2.reason).toBe('mismatch');
    expect(c2.mismatchAt).toBe(1);
    expect(c2.outputs).toEqual([0, 0]);

    const c3 = evaluateClockCandidate(program, 3, 10_000, 64);
    expect(c3.valid).toBe(false);
    expect(c3.reason).toBe('mismatch');
    expect(c3.mismatchAt).toBe(0);

    const c4 = evaluateClockCandidate(program, 4, 10_000, 64);
    expect(c4.valid).toBe(true);
    expect(c4.reason).toBe('cycle-proven');
    expect(c4.cycleStartIndex).toBe(0);
    expect(c4.cyclePeriod).toBe(4);
    expect(c4.mismatchAt).toBeNull();
    expect(c4.outputs).toEqual([0, 1, 0, 1, 0]);
    expect(Object.isFrozen(c4)).toBe(true);
    expect(Object.isFrozen(c4.outputs)).toBe(true);
  });

  it('classifies halted, step-limit, and output-limit outcomes accurately', () => {
    const halting = parseAssembunnyProgram('out 0\nout 1');
    const haltedFrame = evaluateClockCandidate(halting, 1, 100, 16);
    expect(haltedFrame.valid).toBe(false);
    expect(haltedFrame.reason).toBe('halted');
    expect(haltedFrame.outputs).toEqual([0, 1]);
    expect(haltedFrame.stepsExecuted).toBe(2);

    const infiniteSilent = parseAssembunnyProgram('inc a\njnz a -1');
    const stepLimitFrame = evaluateClockCandidate(infiniteSilent, 1, 25, 16);
    expect(stepLimitFrame.valid).toBe(false);
    expect(stepLimitFrame.reason).toBe('step-limit');
    expect(stepLimitFrame.stepsExecuted).toBe(25);

    const drifting = parseAssembunnyProgram('inc d\nout 0\nout 1\njnz 1 -3');
    const outputLimitFrame = evaluateClockCandidate(drifting, 1, 1000, 4);
    expect(outputLimitFrame.valid).toBe(false);
    expect(outputLimitFrame.reason).toBe('output-limit');
    expect(outputLimitFrame.outputs).toEqual([0, 1, 0, 1]);
  });

  it('traces candidates up to winning a with default and capped maxSteps', () => {
    const solver = new ClockSignalSolver(20, 10_000, 64);
    const program = solver.parse(BINARY_CLOCK_PROGRAM);

    const fullTrace = solver.trace(program);
    expect(fullTrace).toHaveLength(4);
    expect(fullTrace.map((f) => f.initialA)).toEqual([1, 2, 3, 4]);
    expect(fullTrace[3]!.valid).toBe(true);
    expect(Object.isFrozen(fullTrace)).toBe(true);

    const capped = solver.trace(program, { maxSteps: 2 });
    expect(capped).toHaveLength(2);
    expect(capped[0]!.initialA).toBe(1);
    expect(capped[1]!.initialA).toBe(4);
  });

  it('rejects tgl programs, unsolvable ranges, and invalid configuration limits', () => {
    const solver = new ClockSignalSolver(3, 10_000, 64);
    const tglProgram = solver.parse('tgl a\nout 0');
    expect(() => solver.solve(tglProgram)).toThrow(RangeError);
    expect(() => solver.trace(tglProgram)).toThrow(RangeError);
    expect(() => evaluateClockCandidate(tglProgram, 1, 100, 16)).toThrow(RangeError);

    const binaryProgram = solver.parse(BINARY_CLOCK_PROGRAM);
    expect(() => solver.solve(binaryProgram)).toThrow(/1\.\.3/);
    expect(() => solver.trace(binaryProgram)).toThrow(/1\.\.3/);

    expect(() => new ClockSignalSolver(0, 100, 16)).toThrow(RangeError);
    expect(() => new ClockSignalSolver(10, 0, 16)).toThrow(RangeError);
    expect(() => new ClockSignalSolver(10, 100, 0)).toThrow(RangeError);
    expect(() => evaluateClockCandidate(binaryProgram, 0, 100, 16)).toThrow(RangeError);
    expect(() => solver.trace(binaryProgram, { maxSteps: 0 })).toThrow(RangeError);
  });
});
