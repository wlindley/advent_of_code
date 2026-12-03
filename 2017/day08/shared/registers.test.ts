import { describe, expect, it } from 'vitest';
import { parseRegisterProgram } from './parser';
import {
  ALL_TIME_MAX_POLICY,
  executeProgram,
  FINAL_MAX_POLICY,
  RegisterMachineSolver,
  traceProgram,
} from './registers';

const EXAMPLE_INPUT = [
  'b inc 5 if a > 1',
  'a inc 1 if b < 5',
  'c dec -10 if a >= 1',
  'c inc -20 if c == 10',
].join('\n');

describe('executeProgram & RegisterMachineSolver', () => {
  it('solves the official example for Part 1 (1) and Part 2 (10)', () => {
    const program = parseRegisterProgram(EXAMPLE_INPUT);
    const summary = executeProgram(program);
    expect(summary.finalMax).toBe(1);
    expect(summary.allTimeMax).toBe(10);
    expect(summary.appliedCount).toBe(3);
    expect(summary.registers).toEqual([
      { name: 'a', value: 1 },
      { name: 'b', value: 0 },
      { name: 'c', value: -10 },
    ]);
    expect(Object.isFrozen(summary)).toBe(true);
    expect(Object.isFrozen(summary.registers)).toBe(true);

    const part1 = new RegisterMachineSolver(FINAL_MAX_POLICY);
    const part2 = new RegisterMachineSolver(ALL_TIME_MAX_POLICY);
    expect(part1.mode).toBe('final-max');
    expect(part1.policyLabel).toBe('Final Max');
    expect(part1.solve(part1.parse(EXAMPLE_INPUT))).toBe(1);
    expect(part2.mode).toBe('all-time-max');
    expect(part2.policyLabel).toBe('All-Time Max');
    expect(part2.solve(part2.parse(EXAMPLE_INPUT))).toBe(10);
  });

  it('exercises true and false branches of all six comparison operators', () => {
    const raw = [
      'a inc 2 if a == 0',
      'a inc 100 if a == 99',
      'b dec 3 if a != 0',
      'b dec 100 if a != 2',
      'c inc 4 if a > 1',
      'c inc 100 if a > 2',
      'd inc 5 if b < 0',
      'd inc 100 if b < -3',
      'e inc 6 if c >= 4',
      'e inc 100 if c >= 5',
      'f inc 7 if b <= -3',
      'f inc 100 if b <= -4',
    ].join('\n');
    const summary = executeProgram(parseRegisterProgram(raw));
    expect(summary.appliedCount).toBe(6);
    expect(summary.registers).toEqual([
      { name: 'a', value: 2 },
      { name: 'b', value: -3 },
      { name: 'c', value: 4 },
      { name: 'd', value: 5 },
      { name: 'e', value: 6 },
      { name: 'f', value: 7 },
    ]);
  });

  it('keeps untouched 0-initialized condition register as finalMax and allTimeMax when modified registers stay negative', () => {
    const raw = ['a dec 5 if z == 0', 'b inc -3 if a < 0'].join('\n');
    const summary = executeProgram(parseRegisterProgram(raw));
    expect(summary.finalMax).toBe(0);
    expect(summary.allTimeMax).toBe(0);
    expect(summary.registers).toEqual([
      { name: 'a', value: -5 },
      { name: 'b', value: -3 },
      { name: 'z', value: 0 },
    ]);
  });

  it('rejects empty instruction lists in executeProgram and traceProgram', () => {
    expect(() => executeProgram([])).toThrow(/at least one instruction/i);
    expect(() => traceProgram([], FINAL_MAX_POLICY, 10)).toThrow(/at least one instruction/i);
  });

  it('traces bounded frames with maxSteps = 1, 3, omitted, and empty options for both policies', () => {
    const program = parseRegisterProgram(EXAMPLE_INPUT);
    const part1 = new RegisterMachineSolver(FINAL_MAX_POLICY);
    const part2 = new RegisterMachineSolver(ALL_TIME_MAX_POLICY);

    const allFrames = part1.trace(program);
    expect(allFrames).toHaveLength(5);
    expect(allFrames[0]!.lastInstruction).toBeNull();
    expect(allFrames[0]!.summary).toMatch(/Initial state/i);
    expect(allFrames[1]!.lastApplied).toBe(false);
    expect(allFrames[1]!.summary).toMatch(/skipped/i);
    expect(allFrames[4]!.currentMax).toBe(1);
    expect(allFrames[4]!.allTimeMax).toBe(10);
    expect(allFrames[4]!.summary).toMatch(/applied/i);

    const emptyOptsFrames = part2.trace(program, {});
    expect(emptyOptsFrames).toHaveLength(5);
    expect(emptyOptsFrames[0]!.mode).toBe('all-time-max');

    const sampledThree = part1.trace(program, { maxSteps: 3 });
    expect(sampledThree).toHaveLength(3);
    expect(sampledThree[0]!.executedCount).toBe(0);
    expect(sampledThree[2]!.executedCount).toBe(4);

    const sampledOne = traceProgram(program, ALL_TIME_MAX_POLICY, 1);
    expect(sampledOne).toHaveLength(1);
    expect(sampledOne[0]!.executedCount).toBe(4);
    expect(sampledOne[0]!.allTimeMax).toBe(10);

    expect(() => part1.trace(program, { maxSteps: 0 })).toThrow(RangeError);
  });
});
