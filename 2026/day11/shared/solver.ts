import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { executeProgram } from './instruction';
import { parseWarehouseProgram } from './parser';
import type { WarehouseProgram, WarehouseTraceStep } from './types';

export const DEFAULT_MAX_TRACE_STEPS = 64;
export const PART1_ITEM_ID = 2026n;

/** Polymorphic execution or inversion strategy for warehouse logistics software. */
export interface WarehousePolicy {
  readonly metricLabel: string;
  readonly secondaryLabel: string;
  solve(program: WarehouseProgram): bigint;
  trace(program: WarehouseProgram, maxSteps: number): readonly WarehouseTraceStep[];
}

/** Uniformly samples execution trace steps while preserving initial and final frames. */
export function sampleWarehouseSteps(
  steps: readonly WarehouseTraceStep[],
  maxSteps: number,
): readonly WarehouseTraceStep[] {
  const indices = sampleTraceIndices(steps.length, maxSteps);
  return Object.freeze(
    indices.map((rawIdx, stepIndex) =>
      Object.freeze({ ...steps[rawIdx]!, stepIndex, totalSteps: indices.length }),
    ),
  );
}

function buildForwardTrace(program: WarehouseProgram, initialItem: bigint, maxSteps: number): readonly WarehouseTraceStep[] {
  const result = executeProgram(program, initialItem);
  const full: WarehouseTraceStep[] = [
    Object.freeze({
      stepIndex: 0, totalSteps: result.steps.length + 1,
      instructionIndex: 0, instructionText: 'Initial acc',
      before: initialItem, after: initialItem, applied: true, detailLabel: 'Init', metricValue: initialItem,
    }),
  ];
  for (const step of result.steps) {
    full.push(
      Object.freeze({
        stepIndex: full.length, totalSteps: result.steps.length + 1,
        instructionIndex: step.instructionIndex + 1, instructionText: step.instructionText,
        before: step.before, after: step.after, applied: step.applied,
        detailLabel: step.applied ? 'Executed' : 'Skipped', metricValue: step.after,
      }),
    );
  }
  return sampleWarehouseSteps(full, maxSteps);
}

/** Creates a forward execution policy parameterized by initial accumulator item number. */
export function createForwardPolicy(initialItem: bigint, metricLabel: string): WarehousePolicy {
  return Object.freeze({
    metricLabel,
    secondaryLabel: 'Status',
    solve: (program: WarehouseProgram) => executeProgram(program, initialItem).finalValue,
    trace: (program: WarehouseProgram, maxSteps: number) => buildForwardTrace(program, initialItem, maxSteps),
  });
}

export const PART1_WAREHOUSE_POLICY = createForwardPolicy(PART1_ITEM_ID, 'Location ID');

/** Policy-driven solver for 2026 Day 11 Sprawling Warehouse. */
export class WarehouseSolver
  implements Required<PuzzleSolver<WarehouseProgram, bigint, WarehouseTraceStep>>
{
  private readonly policy: WarehousePolicy;

  constructor(policy: WarehousePolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): WarehouseProgram {
    return parseWarehouseProgram(raw);
  }

  solve(program: WarehouseProgram): bigint {
    return this.policy.solve(program);
  }

  trace(program: WarehouseProgram, options?: TraceOptions): readonly WarehouseTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(program, maxSteps);
  }
}
