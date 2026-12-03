/** Number of integer registers in the Day 19 wrist device (`r0..r5`). */
export const REGISTER_COUNT = 6;

/** Default trace frame cap for browser visualization playback. */
export const DEFAULT_MAX_TRACE_STEPS = 250;

/** Default VM step ceiling preventing unbounded loops on malformed inputs. */
export const DEFAULT_MAX_EXEC_STEPS = 100_000;

/** Execution mode distinguishing Part 1 (`r0 = 0`) and Part 2 (`r0 = 1`). */
export type FlowMode = 'r0-zero' | 'r0-one';

/** Frozen descriptor identifying the 6 distinct registers of a Day 19 divisor-sum kernel. */
export class DivisorKernel {
  readonly accReg: number;
  readonly outerReg: number;
  readonly innerReg: number;
  readonly tmpReg: number;
  readonly targetReg: number;

  constructor(accReg: number, outerReg: number, innerReg: number, tmpReg: number, targetReg: number) {
    this.accReg = accReg;
    this.outerReg = outerReg;
    this.innerReg = innerReg;
    this.tmpReg = tmpReg;
    this.targetReg = targetReg;
    Object.freeze(this);
  }
}

/** Frozen summary of executing a Day 19 wrist-device program to completion. */
export class FlowRunResult {
  readonly finalRegs: readonly number[];
  readonly stepsExecuted: number;
  readonly fastForwardedTarget: number | null;
  readonly divisors: readonly number[];

  constructor(
    finalRegs: readonly number[],
    stepsExecuted: number,
    fastForwardedTarget: number | null,
    divisors: readonly number[],
  ) {
    this.finalRegs = Object.freeze(finalRegs.slice());
    this.stepsExecuted = stepsExecuted;
    this.fastForwardedTarget = fastForwardedTarget;
    this.divisors = Object.freeze(divisors.slice());
    Object.freeze(this);
  }
}

/** Frozen single-step trace frame emitted for interactive CPU visualization. */
export class FlowTraceFrame {
  readonly mode: FlowMode;
  readonly stepIndex: number;
  readonly executedIp: number | null;
  readonly ip: number;
  readonly regs: readonly number[];
  readonly halted: boolean;
  readonly fastForwardedTarget: number | null;
  readonly divisors: readonly number[];

  constructor(
    mode: FlowMode,
    stepIndex: number,
    executedIp: number | null,
    ip: number,
    regs: readonly number[],
    halted: boolean,
    fastForwardedTarget: number | null,
    divisors: readonly number[],
  ) {
    this.mode = mode;
    this.stepIndex = stepIndex;
    this.executedIp = executedIp;
    this.ip = ip;
    this.regs = Object.freeze(regs.slice());
    this.halted = halted;
    this.fastForwardedTarget = fastForwardedTarget;
    this.divisors = Object.freeze(divisors.slice());
    Object.freeze(this);
  }
}
