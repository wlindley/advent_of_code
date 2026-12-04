import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseGiftBoxes } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type GiftBox,
  type GiftOrderFrame,
  type GiftOrderInput,
  type GiftOrderMode,
  type GiftOrderPolicy,
} from './types';

export { DEFAULT_MAX_TRACE_STEPS };

function computeCumulativeTotals(
  boxes: readonly GiftBox[],
  policy: GiftOrderPolicy,
): readonly number[] {
  const totals: number[] = [];
  let running = 0;
  for (let i = 0; i < boxes.length; i += 1) {
    running += policy.measureTotal(boxes[i]!);
    totals.push(running);
  }
  return totals;
}

function buildTraceFrames(
  boxes: readonly GiftBox[],
  policy: GiftOrderPolicy,
  maxSteps: number,
): readonly GiftOrderFrame[] {
  const cumulativeTotals = computeCumulativeTotals(boxes, policy);
  const sampled = sampleTraceIndices(boxes.length, maxSteps);
  const frames: GiftOrderFrame[] = [];

  for (let k = 0; k < sampled.length; k += 1) {
    const boxIndex = sampled[k]!;
    const box = boxes[boxIndex]!;
    frames.push(Object.freeze({
      stepIndex: k,
      boxIndex,
      totalBoxes: boxes.length,
      box,
      baseAmount: policy.measureBase(box),
      extraAmount: policy.measureExtra(box),
      boxTotal: policy.measureTotal(box),
      cumulativeTotal: cumulativeTotals[boxIndex]!,
    }));
  }

  return Object.freeze(frames);
}

export const WRAPPING_PAPER_POLICY: GiftOrderPolicy = Object.freeze({
  mode: 'paper',
  label: 'Wrapping Paper',
  unit: 'sq ft',
  measureBase: (box: GiftBox) => box.surfaceArea,
  measureExtra: (box: GiftBox) => box.smallestSideArea,
  measureTotal: (box: GiftBox) => box.wrappingPaperArea,
});

export const RIBBON_LENGTH_POLICY: GiftOrderPolicy = Object.freeze({
  mode: 'ribbon',
  label: 'Ribbon Length',
  unit: 'ft',
  measureBase: (box: GiftBox) => box.smallestPerimeter,
  measureExtra: (box: GiftBox) => box.volume,
  measureTotal: (box: GiftBox) => box.ribbonLength,
});

/** Reusable Advent of Code 2015 Day 2 solver parameterized by gift-order policy. */
export class GiftOrderSolver implements Required<PuzzleSolver<GiftOrderInput, string, GiftOrderFrame>> {
  private readonly policy: GiftOrderPolicy;

  constructor(policy: GiftOrderPolicy) {
    this.policy = policy;
  }

  get mode(): GiftOrderMode {
    return this.policy.mode;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  get unit(): string {
    return this.policy.unit;
  }

  parse(raw: string): GiftOrderInput {
    return parseGiftBoxes(raw);
  }

  solve(input: GiftOrderInput): string {
    let total = 0;
    for (let i = 0; i < input.boxes.length; i += 1) {
      total += this.policy.measureTotal(input.boxes[i]!);
    }
    return String(total);
  }

  trace(input: GiftOrderInput, options?: TraceOptions): readonly GiftOrderFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return buildTraceFrames(input.boxes, this.policy, limit);
  }
}
