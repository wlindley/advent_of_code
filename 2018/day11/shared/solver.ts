import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { buildFuelGrid, traceChargeSearch } from './fuelGrid';
import { parseGridSerialNumber } from './parser';
import type { ChargePolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  FuelGrid,
  type ChargeMode,
  type ChargeSolveResult,
  type ChargeTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 11 solver parameterized by search policy. */
export class ChronalChargeSolver
  implements Required<PuzzleSolver<FuelGrid, string, ChargeTraceFrame>>
{
  private readonly policy: ChargePolicy;
  readonly gridSize: number;

  constructor(policy: ChargePolicy, gridSize: number) {
    if (!Number.isInteger(gridSize) || gridSize < 1) {
      throw new RangeError(`gridSize must be a positive integer, got ${gridSize}`);
    }
    this.policy = policy;
    this.gridSize = gridSize;
    Object.freeze(this);
  }

  get mode(): ChargeMode {
    return this.policy.mode;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): FuelGrid {
    return buildFuelGrid(parseGridSerialNumber(raw), this.gridSize);
  }

  solveDetailed(grid: FuelGrid): ChargeSolveResult {
    const square = this.policy.solve(grid);
    return Object.freeze({
      square,
      formatted: this.policy.formatAnswer(square),
      serialNumber: grid.serialNumber,
      gridSize: grid.size,
    });
  }

  solve(grid: FuelGrid): string {
    return this.solveDetailed(grid).formatted;
  }

  trace(grid: FuelGrid, options?: TraceOptions): readonly ChargeTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return traceChargeSearch(grid, this.policy.mode, limit);
  }
}
