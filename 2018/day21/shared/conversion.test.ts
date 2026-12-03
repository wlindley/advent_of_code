import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { IpProgram, parseIpProgram, stepIpProgram } from '../../shared/wristDevice';
import {
  ChronalConversionSolver,
  FEWEST_STEPS_POLICY,
  LAST_UNIQUE_HALT_VALUE_POLICY,
  MOST_STEPS_POLICY,
  REGISTER_COUNT,
  collectHaltCandidates,
  traceConversion,
} from './index';

const SYNTHETIC_DAY21 = [
  '#ip 4',
  'seti 123 0 3',
  'bani 3 456 3',
  'eqri 3 72 3',
  'addr 3 4 4',
  'seti 0 0 4',
  'seti 0 0 3',
  'bori 3 16 2',
  'seti 13 0 3',
  'bani 2 7 5',
  'addr 3 5 3',
  'bani 3 63 3',
  'muli 3 5 3',
  'bani 3 63 3',
  'gtir 8 2 5',
  'addr 5 4 4',
  'addi 4 1 4',
  'seti 27 0 4',
  'seti 0 0 5',
  'addi 5 1 1',
  'muli 1 8 1',
  'gtrr 1 2 1',
  'addr 1 4 4',
  'addi 4 1 4',
  'seti 25 0 4',
  'addi 5 1 5',
  'seti 17 0 4',
  'setr 5 0 2',
  'seti 7 0 4',
  'eqrr 3 0 5',
  'addr 5 4 4',
  'seti 5 0 4',
].join('\n');

function runPureVm(program: IpProgram, r0: number): number {
  const regs = [r0, 0, 0, 0, 0, 0];
  let ip = 0;
  let steps = 0;
  while (ip >= 0 && ip < program.length) {
    ip = stepIpProgram(program, regs, ip);
    steps += 1;
  }
  return steps;
}

describe('2018 Day 21 shared executor and solver', () => {
  it('matches pure VM and div-loop fast-forward bit-for-bit and verifies halting steps', () => {
    const program = parseIpProgram(SYNTHETIC_DAY21, REGISTER_COUNT);
    const slow = collectHaltCandidates(program, false, false, 100_000);
    const fast = collectHaltCandidates(program, false, true, 100_000);

    expect(fast.firstValue).toBe(15);
    expect(fast.firstValue).toBe(slow.firstValue);
    expect(fast.lastUniqueValue).toBe(slow.lastUniqueValue);
    expect(fast.repeatValue).toBe(slow.repeatValue);
    expect(fast.repeatIndex).toBe(slow.repeatIndex);
    expect(fast.candidates).toEqual(slow.candidates);
    expect(fast.candidates.length).toBeGreaterThan(2);
    expect(fast.vmSteps).toBeLessThan(slow.vmSteps);

    const firstOnly = collectHaltCandidates(program, true, true, 100_000);
    expect(firstOnly.firstValue).toBe(fast.firstValue);
    expect(firstOnly.repeatValue).toBeNull();
    expect(firstOnly.repeatIndex).toBeNull();

    expect(runPureVm(program, fast.lastUniqueValue)).toBeGreaterThan(runPureVm(program, fast.firstValue));
  });

  it('prevents premature halting on candidate 0 and skips fast-forward on negative dividends', () => {
    const zeroProg = parseIpProgram(
      ['#ip 4', 'seti 0 0 3', 'eqrr 0 3 5', 'addr 5 4 4', 'addi 3 1 3', 'bani 3 1 3', 'seti 0 0 4'].join('\n'),
      REGISTER_COUNT,
    );
    const orbit = collectHaltCandidates(zeroProg, false, false, 1_000);
    expect(orbit.candidates).toEqual([0, 1]);
    expect(orbit.repeatValue).toBe(0);
    expect(orbit.lastUniqueValue).toBe(1);

    const negDivProg = parseIpProgram(
      [
        '#ip 2',
        'seti -3 0 5',
        'seti 0 0 1',
        'addi 1 1 3',
        'muli 3 4 3',
        'gtrr 3 5 3',
        'addr 3 2 2',
        'addi 2 1 2',
        'seti 9 0 2',
        'addi 1 1 1',
        'seti 1 0 2',
        'eqrr 1 0 4',
        'seti 99 0 2',
      ].join('\n'),
      REGISTER_COUNT,
    );
    expect(collectHaltCandidates(negDivProg, true, true, 1_000).firstValue).toBe(0);
  });

  it('validates register count, maxVmSteps, unexpected halt, and bounded traces', () => {
    const fourReg = parseIpProgram('#ip 0\neqrr 1 0 2', 4);
    expect(() => collectHaltCandidates(fourReg, true, true, 100)).toThrow(RangeError);
    const prog = parseIpProgram(SYNTHETIC_DAY21, REGISTER_COUNT);
    expect(() => collectHaltCandidates(prog, true, true, 0)).toThrow(RangeError);
    expect(() => collectHaltCandidates(prog, true, true, 5)).toThrow(RangeError);
    const earlyHalt = parseIpProgram('#ip 0\nseti 5 0 0\neqrr 1 0 2', REGISTER_COUNT);
    expect(() => collectHaltCandidates(earlyHalt, true, false, 100)).toThrow(RangeError);
    expect(() => traceConversion(prog, 'fewest-steps', 5, 10)).toThrow(RangeError);
    expect(() => traceConversion(earlyHalt, 'fewest-steps', 100, 10)).toThrow(RangeError);

    const p1 = new ChronalConversionSolver(FEWEST_STEPS_POLICY);
    const p2 = new ChronalConversionSolver(LAST_UNIQUE_HALT_VALUE_POLICY);
    expect(LAST_UNIQUE_HALT_VALUE_POLICY).toBe(MOST_STEPS_POLICY);
    expect(p1.mode).toBe('fewest-steps');
    expect(p2.mode).toBe('most-steps');
    expect(p1.policyLabel).toContain('Fewest');
    expect(p2.policyLabel).toContain('Most');

    const ans1 = executeSolver(p1, SYNTHETIC_DAY21).answer;
    const ans2 = executeSolver(p2, SYNTHETIC_DAY21).answer;
    expect(ans1).toBe(15);
    expect(ans2).not.toBe(15);

    expect(p1.trace(prog).length).toBeGreaterThan(5);
    const t1 = p1.trace(prog, { maxSteps: 5 });
    expect(t1).toHaveLength(5);
    expect(t1[t1.length - 1]!.firstValue).toBe(15);
    expect(t1[0]!.regs).not.toBeNull();

    const t2 = p2.trace(prog, { maxSteps: 5 });
    expect(t2).toHaveLength(5);
    expect(t2[t2.length - 1]!.repeatValue).not.toBeNull();
    expect(t2[t2.length - 1]!.lastUniqueValue).toBe(ans2);
    expect(() => p1.trace(prog, { maxSteps: 0 })).toThrow(RangeError);
  });
});
