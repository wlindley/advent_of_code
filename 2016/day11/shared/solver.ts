import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { assignShortCodes, parseFacilitySpec } from './parser';
import { buildFacilityTrace, solveFacility } from './reconstruct';
import {
  DEFAULT_MAX_TRACE_STEPS,
  FLOOR_COUNT,
  MAX_PAIRS,
  type ElementPairSpec,
  type ExtraElementSpec,
  type FacilitySetupPolicy,
  type FacilitySpec,
  type FacilityTraceFrame,
} from './types';

function assertFloor(floor: number, fieldName: string): void {
  if (!Number.isInteger(floor) || floor < 0 || floor >= FLOOR_COUNT) {
    throw new RangeError(`Invalid ${fieldName}: ${floor}`);
  }
}

/** Standard Part 1 policy that preserves the parsed facility layout unchanged. */
export const STANDARD_SETUP_POLICY: FacilitySetupPolicy = Object.freeze({
  id: 'standard',
  label: 'Standard Facility (Part 1)',
  apply(parsed: FacilitySpec): FacilitySpec {
    return parsed;
  },
});

/** Creates a policy that appends extra shielded or unshielded element pairs with unique shortCodes. */
export function createExtraPairsPolicy(
  id: string,
  label: string,
  extras: readonly ExtraElementSpec[],
): FacilitySetupPolicy {
  return Object.freeze({
    id,
    label,
    apply(parsed: FacilitySpec): FacilitySpec {
      if (parsed.pairs.length + extras.length > MAX_PAIRS) {
        throw new Error(`At most ${MAX_PAIRS} element pairs are supported`);
      }
      const seenElements = new Set(parsed.pairs.map((p) => p.element));
      const usedCodes = new Set(parsed.pairs.map((p) => p.shortCode));
      for (const extra of extras) {
        assertFloor(extra.generatorFloor, 'generatorFloor');
        assertFloor(extra.microchipFloor, 'microchipFloor');
        if (seenElements.has(extra.element)) throw new Error(`Duplicate element in policy: ${extra.element}`);
        seenElements.add(extra.element);
      }
      const codes = assignShortCodes(extras.map((e) => e.element), usedCodes);
      const appended: ElementPairSpec[] = extras.map((extra, index) =>
        Object.freeze({
          element: extra.element,
          shortCode: codes[index]!,
          generatorFloor: extra.generatorFloor,
          microchipFloor: extra.microchipFloor,
        }),
      );
      return Object.freeze({ initialElevator: parsed.initialElevator, pairs: Object.freeze([...parsed.pairs, ...appended]) });
    },
  });
}

/** Pre-built Part 2 policy adding elerium and dilithium pairs on floor 1. */
export const PART2_EXPANDED_FLOOR1_POLICY: FacilitySetupPolicy = createExtraPairsPolicy(
  'expanded-floor1',
  'Expanded Floor 1 (+elerium, +dilithium)',
  [
    { element: 'elerium', generatorFloor: 0, microchipFloor: 0 },
    { element: 'dilithium', generatorFloor: 0, microchipFloor: 0 },
  ],
);

/** Policy-parameterized solver for AoC 2016 Day 11 RTG containment facility puzzles. */
export class RtgFacilitySolver implements PuzzleSolver<FacilitySpec, number, FacilityTraceFrame> {
  private readonly policy: FacilitySetupPolicy;

  constructor(policy: FacilitySetupPolicy) {
    this.policy = policy;
  }

  get policyId(): string {
    return this.policy.id;
  }

  parse(raw: string): FacilitySpec {
    return this.policy.apply(parseFacilitySpec(raw));
  }

  solve(input: FacilitySpec): number {
    return solveFacility(input).minSteps;
  }

  trace(input: FacilitySpec, options?: TraceOptions): readonly FacilityTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return buildFacilityTrace(input, solveFacility(input), maxSteps);
  }
}
