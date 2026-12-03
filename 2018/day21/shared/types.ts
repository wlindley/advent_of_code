/** Number of integer registers in the Day 21 wrist device (`r0..r5`). */
export const REGISTER_COUNT = 6;

/** Default trace frame cap for browser visualization playback. */
export const DEFAULT_MAX_TRACE_STEPS = 250;

/** Default VM step ceiling preventing unbounded loops on malformed inputs. */
export const DEFAULT_MAX_VM_STEPS = 10_000_000;

/** Optimization mode distinguishing Part 1 (`fewest-steps`) and Part 2 (`most-steps`). */
export type ConversionMode = 'fewest-steps' | 'most-steps';

/** Frozen descriptor for the unique `eqrr` halt-comparison site against register 0. */
export class HaltCheckSite {
  readonly ip: number;
  readonly compareReg: number;
  readonly resultReg: number;

  constructor(ip: number, compareReg: number, resultReg: number) {
    this.ip = ip;
    this.compareReg = compareReg;
    this.resultReg = resultReg;
    Object.freeze(this);
  }
}

/** Frozen descriptor for the 9-instruction floor-division inner loop kernel. */
export class DivLoopKernel {
  readonly entryIp: number;
  readonly exitIp: number;
  readonly quotientReg: number;
  readonly dividendReg: number;
  readonly tmpReg: number;
  readonly divisor: number;

  constructor(
    entryIp: number,
    exitIp: number,
    quotientReg: number,
    dividendReg: number,
    tmpReg: number,
    divisor: number,
  ) {
    this.entryIp = entryIp;
    this.exitIp = exitIp;
    this.quotientReg = quotientReg;
    this.dividendReg = dividendReg;
    this.tmpReg = tmpReg;
    this.divisor = divisor;
    Object.freeze(this);
  }
}

/** Frozen result of collecting halt candidates until first hit or cycle closure. */
export class HaltOrbitResult {
  readonly firstValue: number;
  readonly lastUniqueValue: number;
  readonly repeatValue: number | null;
  readonly repeatIndex: number | null;
  readonly candidates: readonly number[];
  readonly vmSteps: number;

  constructor(
    firstValue: number,
    lastUniqueValue: number,
    repeatValue: number | null,
    repeatIndex: number | null,
    candidates: readonly number[],
    vmSteps: number,
  ) {
    this.firstValue = firstValue;
    this.lastUniqueValue = lastUniqueValue;
    this.repeatValue = repeatValue;
    this.repeatIndex = repeatIndex;
    this.candidates = Object.freeze(candidates.slice());
    this.vmSteps = vmSteps;
    Object.freeze(this);
  }
}

export interface ConversionTraceFrameInit {
  readonly mode: ConversionMode;
  readonly stepIndex: number;
  readonly vmSteps: number;
  readonly ip: number;
  readonly executedIp: number | null;
  readonly regs: readonly number[] | null;
  readonly compareReg: number;
  readonly haltCheckIp: number;
  readonly candidatesCount: number;
  readonly candidateIndex: number | null;
  readonly activeCandidate: number | null;
  readonly firstValue: number | null;
  readonly lastUniqueValue: number | null;
  readonly repeatValue: number | null;
  readonly repeatIndex: number | null;
}

/** Frozen trace frame emitted for bounded Part 1 CPU or Part 2 orbit playback. */
export class ConversionTraceFrame {
  readonly mode: ConversionMode;
  readonly stepIndex: number;
  readonly vmSteps: number;
  readonly ip: number;
  readonly executedIp: number | null;
  readonly regs: readonly number[] | null;
  readonly compareReg: number;
  readonly haltCheckIp: number;
  readonly candidatesCount: number;
  readonly candidateIndex: number | null;
  readonly activeCandidate: number | null;
  readonly firstValue: number | null;
  readonly lastUniqueValue: number | null;
  readonly repeatValue: number | null;
  readonly repeatIndex: number | null;

  constructor(init: ConversionTraceFrameInit) {
    this.mode = init.mode;
    this.stepIndex = init.stepIndex;
    this.vmSteps = init.vmSteps;
    this.ip = init.ip;
    this.executedIp = init.executedIp;
    this.regs = init.regs === null ? null : Object.freeze(init.regs.slice());
    this.compareReg = init.compareReg;
    this.haltCheckIp = init.haltCheckIp;
    this.candidatesCount = init.candidatesCount;
    this.candidateIndex = init.candidateIndex;
    this.activeCandidate = init.activeCandidate;
    this.firstValue = init.firstValue;
    this.lastUniqueValue = init.lastUniqueValue;
    this.repeatValue = init.repeatValue;
    this.repeatIndex = init.repeatIndex;
    Object.freeze(this);
  }
}
