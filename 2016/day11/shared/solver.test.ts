import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  createExtraPairsPolicy,
  PART2_EXPANDED_FLOOR1_POLICY,
  RtgFacilitySolver,
  STANDARD_SETUP_POLICY,
} from './solver';

const EXAMPLE_INPUT = [
  'The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.',
  'The second floor contains a hydrogen generator.',
  'The third floor contains a lithium generator.',
  'The fourth floor contains nothing relevant.',
].join('\n');

describe('RtgFacilitySolver and policies', () => {
  it('solves the official example with STANDARD_SETUP_POLICY in 11 steps', () => {
    const solver = new RtgFacilitySolver(STANDARD_SETUP_POLICY);
    expect(solver.policyId).toBe('standard');
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe(11);
  });

  it('produces full and capped traces and validates maxSteps', () => {
    const solver = new RtgFacilitySolver(STANDARD_SETUP_POLICY);
    const spec = solver.parse(EXAMPLE_INPUT);
    const full = solver.trace(spec);
    expect(full).toHaveLength(12);
    const capped = solver.trace(spec, { maxSteps: 5 });
    expect(capped).toHaveLength(5);
    expect(capped[0]!.step).toBe(0);
    expect(capped[4]!.step).toBe(11);
    expect(() => solver.trace(spec, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('applies PART2_EXPANDED_FLOOR1_POLICY with collision-free shortCodes', () => {
    const solver = new RtgFacilitySolver(PART2_EXPANDED_FLOOR1_POLICY);
    expect(solver.policyId).toBe('expanded-floor1');

    const twoPairOnF1 = [
      'The first floor contains a elerium-compatible microchip.',
      'The second floor contains an elerium generator.',
      'The third floor contains nothing relevant.',
      'The fourth floor contains nothing relevant.',
    ].join('\n');
    expect(() => solver.parse(twoPairOnF1)).toThrow(/Duplicate element/);

    const collidingCodeInput = [
      'The first floor contains an elk-compatible microchip and an elk generator.',
      'The second floor contains nothing relevant.',
      'The third floor contains nothing relevant.',
      'The fourth floor contains nothing relevant.',
    ].join('\n');
    const spec = solver.parse(collidingCodeInput);
    expect(spec.pairs.map((p) => p.shortCode)).toEqual(['El', 'Ee', 'Di']);
    expect(Object.isFrozen(spec)).toBe(true);
    expect(Object.isFrozen(spec.pairs)).toBe(true);
    expect(Object.isFrozen(spec.pairs[1])).toBe(true);
    expect(solver.solve(spec)).toBeGreaterThan(0);
  });

  it('rejects out-of-range extra floors and >7 total pairs in createExtraPairsPolicy', () => {
    const badGenFloor = createExtraPairsPolicy('bad-g', 'Bad Gen', [
      { element: 'cobalt', generatorFloor: 4, microchipFloor: 0 },
    ]);
    const badChipFloor = createExtraPairsPolicy('bad-m', 'Bad Chip', [
      { element: 'cobalt', generatorFloor: 0, microchipFloor: -1 },
    ]);
    const standard = new RtgFacilitySolver(STANDARD_SETUP_POLICY).parse(EXAMPLE_INPUT);
    expect(() => badGenFloor.apply(standard)).toThrow(/Invalid generatorFloor/);
    expect(() => badChipFloor.apply(standard)).toThrow(/Invalid microchipFloor/);

    const sixPairs = [
      'The first floor contains a aa generator, a bb generator, a cc generator, a dd generator, a ee generator, and a ff generator.',
      'The second floor contains a aa-compatible microchip, a bb-compatible microchip, a cc-compatible microchip, a dd-compatible microchip, a ee-compatible microchip, and a ff-compatible microchip.',
      'The third floor contains nothing relevant.',
      'The fourth floor contains nothing relevant.',
    ].join('\n');
    const part2 = new RtgFacilitySolver(PART2_EXPANDED_FLOOR1_POLICY);
    expect(() => part2.parse(sixPairs)).toThrow(/At most 7/);
  });
});
