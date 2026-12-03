import {
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseBoxInventory } from './parser';
import type { InventoryPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type BoxInventory,
  type InventoryTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 2 solver parameterized by inventory policy. */
export class InventorySolver<TAnswer>
  implements Required<PuzzleSolver<BoxInventory, TAnswer, InventoryTraceFrame>>
{
  private readonly policy: InventoryPolicy<TAnswer>;

  constructor(policy: InventoryPolicy<TAnswer>) {
    this.policy = policy;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): BoxInventory {
    return parseBoxInventory(raw);
  }

  solve(inventory: BoxInventory): TAnswer {
    return this.policy.solve(inventory);
  }

  trace(inventory: BoxInventory, options?: TraceOptions): readonly InventoryTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(inventory, limit);
  }
}
