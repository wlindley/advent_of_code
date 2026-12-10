import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseIceExpanse, type IceExpanse } from './region';
import { solveIndividualRegion } from './routing';
import type { ExpansePlan, ExpanseTraceStep, RegionPlan } from './types';

export const DEFAULT_MAX_TRACE_STEPS = 64;

/** Polymorphic routing strategy over all regions of an IceExpanse. */
export interface ExpanseRoutingPolicy {
  readonly metricLabel: string;
  solveExpanse(expanse: IceExpanse): ExpansePlan;
}

/** Multiplies per-region instruction counts as exact BigInt. */
export function multiplyRegionCounts(plans: readonly RegionPlan[]): bigint {
  let product = 1n;
  for (const plan of plans) product *= plan.minInstructions;
  return product;
}

/** Part 1 policy: independent single-robot instructions per isolated region. */
export const INDIVIDUAL_ROUTING_POLICY: ExpanseRoutingPolicy = Object.freeze({
  metricLabel: 'Instruction Product',
  solveExpanse: (expanse: IceExpanse): ExpansePlan => {
    const regions = expanse.regions.map(solveIndividualRegion);
    return Object.freeze({ regions: Object.freeze(regions), answer: multiplyRegionCounts(regions) });
  },
});

function flattenExpanseFrames(
  expanse: IceExpanse, plan: ExpansePlan,
): readonly Omit<ExpanseTraceStep, 'stepIndex' | 'totalSteps'>[] {
  const flat: Omit<ExpanseTraceStep, 'stepIndex' | 'totalSteps'>[] = [];
  const regionCount = expanse.regions.length;
  let runningProduct = 1n;
  for (const regPlan of plan.regions) {
    const totalInstr = Number(regPlan.minInstructions);
    for (let i = 0; i < regPlan.frames.length; i += 1) {
      const frame = regPlan.frames[i]!;
      const isRegionFinal = i === regPlan.frames.length - 1;
      if (isRegionFinal) runningProduct *= regPlan.minInstructions;
      flat.push({
        regionIndex: regPlan.regionIndex, regionCount,
        regionInstruction: i, regionTotalInstructions: totalInstr,
        actionLabel: frame.actionLabel, positions: frame.positions, productSoFar: runningProduct,
      });
    }
  }
  return flat;
}

/** Builds endpoint-preserving sampled trace steps across all region routing frames. */
export function buildExpanseTrace(
  expanse: IceExpanse, plan: ExpansePlan, maxSteps: number,
): readonly ExpanseTraceStep[] {
  const flat = flattenExpanseFrames(expanse, plan);
  const indices = sampleTraceIndices(flat.length, maxSteps);
  return Object.freeze(
    indices.map((rawIdx, stepIndex) => Object.freeze({ ...flat[rawIdx]!, stepIndex, totalSteps: indices.length })),
  );
}

/** Policy-driven solver for 2026 Day 10 Icy Expanse robot evacuation. */
export class IceExpanseSolver
  implements Required<PuzzleSolver<IceExpanse, bigint, ExpanseTraceStep>>
{
  private readonly policy: ExpanseRoutingPolicy;

  constructor(policy: ExpanseRoutingPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): IceExpanse {
    return parseIceExpanse(raw);
  }

  solve(expanse: IceExpanse): bigint {
    return this.policy.solveExpanse(expanse).answer;
  }

  trace(expanse: IceExpanse, options?: TraceOptions): readonly ExpanseTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const plan = this.policy.solveExpanse(expanse);
    return buildExpanseTrace(expanse, plan, maxSteps);
  }
}
