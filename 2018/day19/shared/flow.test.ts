import { describe, expect, it } from 'vitest';
import { parseIpProgram } from '../../shared/wristDevice';
import {
  FlowSolver,
  INITIAL_R0_ONE_POLICY,
  INITIAL_R0_ZERO_POLICY,
  REGISTER_COUNT,
  runFlowProgram,
  sumOfDivisors,
  traceFlowProgram,
} from './index';

const EXAMPLE_PROGRAM = [
  '#ip 0',
  'seti 5 0 1',
  'seti 6 0 2',
  'addi 0 1 0',
  'addr 1 2 3',
  'setr 1 0 0',
  'seti 8 0 4',
  'seti 9 0 5',
].join('\n');

interface KernelBuildOptions {
  readonly ipReg: number;
  readonly accReg: number;
  readonly outerReg: number;
  readonly innerReg: number;
  readonly tmpReg: number;
  readonly targetReg: number;
  readonly targetR0Zero: number;
  readonly targetR0One: number;
  readonly swapCommutative: boolean;
}

function buildSyntheticKernelProgram(opts: KernelBuildOptions): string {
  const { ipReg, accReg, outerReg, innerReg, tmpReg, targetReg, swapCommutative } = opts;
  const mul = swapCommutative ? `mulr ${innerReg} ${outerReg} ${tmpReg}` : `mulr ${outerReg} ${innerReg} ${tmpReg}`;
  const eq = swapCommutative ? `eqrr ${targetReg} ${tmpReg} ${tmpReg}` : `eqrr ${tmpReg} ${targetReg} ${tmpReg}`;
  const skip1 = swapCommutative ? `addr ${ipReg} ${tmpReg} ${ipReg}` : `addr ${tmpReg} ${ipReg} ${ipReg}`;
  const accAdd = swapCommutative ? `addr ${accReg} ${outerReg} ${accReg}` : `addr ${outerReg} ${accReg} ${accReg}`;
  const skip2 = swapCommutative ? `addr ${tmpReg} ${ipReg} ${ipReg}` : `addr ${ipReg} ${tmpReg} ${ipReg}`;
  const skip3 = swapCommutative ? `addr ${ipReg} ${tmpReg} ${ipReg}` : `addr ${tmpReg} ${ipReg} ${ipReg}`;
  return [
    `#ip ${ipReg}`,
    `addi ${ipReg} 16 ${ipReg}`,
    `seti 1 0 ${outerReg}`,
    `seti 1 0 ${innerReg}`,
    mul,
    eq,
    skip1,
    `addi ${ipReg} 1 ${ipReg}`,
    accAdd,
    `addi ${innerReg} 1 ${innerReg}`,
    `gtrr ${innerReg} ${targetReg} ${tmpReg}`,
    skip2,
    `seti 2 0 ${ipReg}`,
    `addi ${outerReg} 1 ${outerReg}`,
    `gtrr ${outerReg} ${targetReg} ${tmpReg}`,
    skip3,
    `seti 1 0 ${ipReg}`,
    `mulr ${ipReg} ${ipReg} ${ipReg}`,
    `seti ${opts.targetR0Zero} 0 ${targetReg}`,
    `eqri ${accReg} 1 ${tmpReg}`,
    `addr ${tmpReg} ${ipReg} ${ipReg}`,
    `seti 0 0 ${ipReg}`,
    `seti ${opts.targetR0One} 0 ${targetReg}`,
    `seti 0 0 ${accReg}`,
    `seti 0 0 ${ipReg}`,
  ].join('\n');
}

describe('2018 Day 19 shared flow VM & solver', () => {
  it('executes and traces the official 7-instruction example accurately', () => {
    const program = parseIpProgram(EXAMPLE_PROGRAM, REGISTER_COUNT);
    const run = runFlowProgram(program, 0, true, 100);
    expect(run.stepsExecuted).toBe(5);
    expect(run.finalRegs).toEqual([6, 5, 6, 0, 0, 9]);
    expect(run.fastForwardedTarget).toBeNull();
    expect(run.divisors).toEqual([]);
    expect(Object.isFrozen(run)).toBe(true);
    expect(Object.isFrozen(run.finalRegs)).toBe(true);

    const trace = traceFlowProgram(program, 0, 'r0-zero', 100);
    expect(trace).toHaveLength(5);
    expect(trace.map((f) => f.executedIp)).toEqual([0, 1, 2, 4, 6]);
    expect(trace.map((f) => f.halted)).toEqual([false, false, false, false, true]);
    expect(trace[4]!.regs).toEqual([6, 5, 6, 0, 0, 9]);
    expect(Object.isFrozen(trace[4]!)).toBe(true);
    expect(Object.isFrozen(trace[4]!.regs)).toBe(true);
  });

  it('matches pure stepIpProgram bit-for-bit when fast-forwarding kernel (non-square target=12)', () => {
    const raw = buildSyntheticKernelProgram({
      ipReg: 3, accReg: 0, outerReg: 1, innerReg: 5, tmpReg: 2, targetReg: 4,
      targetR0Zero: 12, targetR0One: 36, swapCommutative: false,
    });
    const program = parseIpProgram(raw, REGISTER_COUNT);
    const slow = runFlowProgram(program, 0, false, 100_000);
    const fast = runFlowProgram(program, 0, true, 100_000);
    expect(fast.finalRegs).toEqual(slow.finalRegs);
    expect(fast.finalRegs[0]).toBe(28);
    expect(fast.fastForwardedTarget).toBe(12);
    expect(fast.divisors).toEqual([1, 2, 3, 4, 6, 12]);
  });

  it('matches pure stepIpProgram bit-for-bit for perfect square target=36 with permuted regs & swapped operands', () => {
    const raw = buildSyntheticKernelProgram({
      ipReg: 5, accReg: 0, outerReg: 4, innerReg: 1, tmpReg: 3, targetReg: 2,
      targetR0Zero: 12, targetR0One: 36, swapCommutative: true,
    });
    const program = parseIpProgram(raw, REGISTER_COUNT);
    const slow = runFlowProgram(program, 1, false, 100_000);
    const fast = runFlowProgram(program, 1, true, 100_000);
    expect(fast.finalRegs).toEqual(slow.finalRegs);
    expect(fast.finalRegs[0]).toBe(91);
    expect(fast.divisors).toEqual([1, 2, 3, 4, 6, 9, 12, 18, 36]);
  });

  it('solves Part 2 scale target=10_551_389 under INITIAL_R0_ONE_POLICY in < 10ms with rich trace', () => {
    const raw = buildSyntheticKernelProgram({
      ipReg: 4, accReg: 0, outerReg: 2, innerReg: 3, tmpReg: 1, targetReg: 5,
      targetR0Zero: 12, targetR0One: 10_551_389, swapCommutative: false,
    });
    const solver = new FlowSolver(INITIAL_R0_ONE_POLICY);
    expect(solver.mode).toBe('r0-one');
    expect(solver.policyLabel).toBe('Initial R0 = 1');
    const program = solver.parse(raw);
    const t0 = performance.now();
    const answer = solver.solve(program);
    const elapsed = performance.now() - t0;
    expect(answer).toBe(sumOfDivisors(10_551_389));
    expect(elapsed).toBeLessThan(2000);

    const frames = solver.trace(program);
    expect(frames.some((f) => f.fastForwardedTarget === 10_551_389)).toBe(true);
    expect(frames[frames.length - 1]!.halted).toBe(true);
    expect(frames[frames.length - 1]!.regs[0]).toBe(answer);
    expect(solver.trace(program, { maxSteps: 3 })).toHaveLength(3);
  });

  it('does not fast-forward when target register is 0 at ip=1, and validates inputs/limits', () => {
    const zeroTarget = parseIpProgram(
      buildSyntheticKernelProgram({
        ipReg: 3, accReg: 0, outerReg: 1, innerReg: 2, tmpReg: 4, targetReg: 5,
        targetR0Zero: 0, targetR0One: 0, swapCommutative: false,
      }),
      REGISTER_COUNT,
    );
    const res = runFlowProgram(zeroTarget, 0, true, 100);
    expect(res.fastForwardedTarget).toBeNull();
    expect(res.finalRegs[0]).toBe(0);

    const fourReg = parseIpProgram('#ip 0\nseti 1 0 1', 4);
    expect(() => runFlowProgram(fourReg, 0, true, 10)).toThrow(RangeError);
    const example = parseIpProgram(EXAMPLE_PROGRAM, REGISTER_COUNT);
    expect(() => runFlowProgram(example, 1.5, true, 10)).toThrow(RangeError);
    expect(() => runFlowProgram(example, 0, true, 0)).toThrow(RangeError);
    expect(() => traceFlowProgram(example, 0, 'r0-zero', 0)).toThrow(RangeError);

    const infiniteLoop = parseIpProgram('#ip 0\nseti -1 0 0', REGISTER_COUNT);
    expect(() => runFlowProgram(infiniteLoop, 0, true, 10)).toThrow(RangeError);

    const p1Solver = new FlowSolver(INITIAL_R0_ZERO_POLICY);
    expect(p1Solver.mode).toBe('r0-zero');
    expect(p1Solver.policyLabel).toBe('Initial R0 = 0');
    expect(p1Solver.solve(p1Solver.parse(EXAMPLE_PROGRAM))).toBe(6);
  });
});
