import type {
  ConditionOp,
  ExecutionResult,
  ExecutionStep,
  GuardCondition,
  OperationKind,
  WarehouseInstruction,
  WarehouseProgram,
} from './types';

/** Total operation dispatch table avoiding switch chains on instruction kind. */
export const OP_APPLY: Readonly<Record<OperationKind, (acc: bigint, operand: bigint) => bigint>> =
  Object.freeze({
    add: (acc, operand) => acc + operand,
    reflect: (acc, operand) => operand - acc,
  });

/** Total guard predicate dispatch table. */
export const GUARD_TEST: Readonly<Record<ConditionOp, (acc: bigint, threshold: bigint) => boolean>> =
  Object.freeze({
    '<': (acc, threshold) => acc < threshold,
    '>': (acc, threshold) => acc > threshold,
  });

/** Evaluates whether `acc` satisfies an optional instruction guard. */
export function matchesGuard(acc: bigint, guard: GuardCondition | null): boolean {
  return guard === null || GUARD_TEST[guard.op](acc, guard.threshold);
}

/** Applies a single warehouse instruction to `acc` if its guard holds. */
export function applyInstruction(
  acc: bigint,
  instruction: WarehouseInstruction,
): { readonly after: bigint; readonly applied: boolean } {
  if (!matchesGuard(acc, instruction.guard)) {
    return Object.freeze({ after: acc, applied: false });
  }
  return Object.freeze({
    after: OP_APPLY[instruction.kind](acc, instruction.operand),
    applied: true,
  });
}

/** Executes a parsed warehouse program top-to-bottom starting from `initialAcc`. */
export function executeProgram(program: WarehouseProgram, initialAcc: bigint): ExecutionResult {
  let acc = initialAcc;
  let appliedCount = 0;
  const steps: ExecutionStep[] = [];
  for (const instr of program.instructions) {
    const before = acc;
    const { after, applied } = applyInstruction(before, instr);
    if (applied) appliedCount += 1;
    acc = after;
    steps.push(
      Object.freeze({
        instructionIndex: instr.index,
        instructionText: instr.raw,
        before,
        after,
        applied,
      }),
    );
  }
  return Object.freeze({
    initialValue: initialAcc,
    finalValue: acc,
    appliedCount,
    steps: Object.freeze(steps),
  });
}
