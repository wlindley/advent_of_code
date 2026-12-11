import type {
  ConditionOp,
  OperationKind,
  WarehouseInstruction,
  WarehouseProgram,
} from '../../shared';

/** Sorted, disjoint, non-adjacent inclusive BigInt intervals `[lo[i], hi[i]]`. */
export interface IntervalSet {
  readonly lo: readonly bigint[];
  readonly hi: readonly bigint[];
}

/** Snapshot after inverting one instruction backward from the target output. */
export interface PreimageStage {
  readonly instructionIndex: number;
  readonly instructionText: string;
  readonly count: bigint;
  readonly intervalCount: number;
}

/** Creates an IntervalSet containing the single integer `value`. */
export function singletonIntervalSet(value: bigint): IntervalSet {
  return Object.freeze({ lo: Object.freeze([value]), hi: Object.freeze([value]) });
}

/** Counts total distinct integers contained across all disjoint intervals. */
export function countIntervalSet(set: IntervalSet): bigint {
  let total = 0n;
  for (let i = 0; i < set.lo.length; i += 1) total += set.hi[i]! - set.lo[i]! + 1n;
  return total;
}

const INVERT_OP: Readonly<Record<OperationKind, (set: IntervalSet, operand: bigint) => IntervalSet>> =
  Object.freeze({
    add: (set, operand) => {
      const n = set.lo.length;
      const lo = new Array<bigint>(n), hi = new Array<bigint>(n);
      for (let i = 0; i < n; i += 1) { lo[i] = set.lo[i]! - operand; hi[i] = set.hi[i]! - operand; }
      return { lo, hi };
    },
    reflect: (set, operand) => {
      const n = set.lo.length;
      const lo = new Array<bigint>(n), hi = new Array<bigint>(n);
      for (let i = 0; i < n; i += 1) {
        const rev = n - 1 - i;
        lo[i] = operand - set.hi[rev]!;
        hi[i] = operand - set.lo[rev]!;
      }
      return { lo, hi };
    },
  });

function clipBelow(set: IntervalSet, maxVal: bigint): IntervalSet {
  const lo: bigint[] = [], hi: bigint[] = [];
  for (let i = 0; i < set.lo.length; i += 1) {
    const a = set.lo[i]!, b = set.hi[i]!;
    if (a > maxVal) break;
    lo.push(a);
    hi.push(b < maxVal ? b : maxVal);
  }
  return { lo, hi };
}

function clipAbove(set: IntervalSet, minVal: bigint): IntervalSet {
  const lo: bigint[] = [], hi: bigint[] = [];
  for (let i = 0; i < set.lo.length; i += 1) {
    const a = set.lo[i]!, b = set.hi[i]!;
    if (b < minVal) continue;
    lo.push(a > minVal ? a : minVal);
    hi.push(b);
  }
  return { lo, hi };
}

function concatAtSeam(left: IntervalSet, right: IntervalSet): IntervalSet {
  if (left.lo.length === 0) return right;
  if (right.lo.length === 0) return left;
  const lo = [...left.lo], hi = [...left.hi];
  let start = 0;
  if (hi[hi.length - 1]! + 1n === right.lo[0]!) {
    hi[hi.length - 1] = right.hi[0]!;
    start = 1;
  }
  for (let i = start; i < right.lo.length; i += 1) {
    lo.push(right.lo[i]!);
    hi.push(right.hi[i]!);
  }
  return { lo, hi };
}

const GUARD_PREIMAGE: Readonly<
  Record<ConditionOp, (set: IntervalSet, instr: WarehouseInstruction, threshold: bigint) => IntervalSet>
> = Object.freeze({
  '<': (set, instr, threshold) =>
    concatAtSeam(
      clipBelow(INVERT_OP[instr.kind](set, instr.operand), threshold - 1n),
      clipAbove(set, threshold),
    ),
  '>': (set, instr, threshold) =>
    concatAtSeam(
      clipBelow(set, threshold),
      clipAbove(INVERT_OP[instr.kind](set, instr.operand), threshold + 1n),
    ),
});

/** Computes the exact sorted disjoint preimage of `set` across one instruction. */
export function stepPreimageBackward(set: IntervalSet, instr: WarehouseInstruction): IntervalSet {
  if (instr.guard === null) return INVERT_OP[instr.kind](set, instr.operand);
  return GUARD_PREIMAGE[instr.guard.op](set, instr, instr.guard.threshold);
}

/** Propagates `[target, target]` backward through all instructions to find every valid start ID. */
export function computePreimage(
  program: WarehouseProgram,
  target: bigint,
): { readonly intervals: IntervalSet; readonly totalCount: bigint; readonly stages: readonly PreimageStage[] } {
  let cur = singletonIntervalSet(target);
  const stages: PreimageStage[] = [];
  for (let i = program.instructions.length - 1; i >= 0; i -= 1) {
    const instr = program.instructions[i]!;
    cur = stepPreimageBackward(cur, instr);
    stages.push(
      Object.freeze({
        instructionIndex: instr.index,
        instructionText: instr.raw,
        count: countIntervalSet(cur),
        intervalCount: cur.lo.length,
      }),
    );
  }
  return Object.freeze({
    intervals: Object.freeze({ lo: Object.freeze(cur.lo), hi: Object.freeze(cur.hi) }),
    totalCount: countIntervalSet(cur),
    stages: Object.freeze(stages),
  });
}
