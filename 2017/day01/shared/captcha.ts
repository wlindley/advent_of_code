import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseDigitRing } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type CaptchaMode,
  type CaptchaResult,
  type CaptchaTraceFrame,
  type DigitMatch,
} from './types';

export interface CaptchaOffsetPolicy {
  readonly mode: CaptchaMode;
  readonly label: string;
  computeOffset(length: number): number;
}

export const NEXT_DIGIT_POLICY: CaptchaOffsetPolicy = Object.freeze({
  mode: 'next-digit',
  label: 'Next Digit (+1)',
  computeOffset(length: number): number {
    if (length < 2) throw new RangeError(`Ring must contain at least 2 digits, got ${length}`);
    return 1;
  },
});

export const HALFWAY_DIGIT_POLICY: CaptchaOffsetPolicy = Object.freeze({
  mode: 'halfway-digit',
  label: 'Halfway Around (+N/2)',
  computeOffset(length: number): number {
    if (length < 2 || length % 2 !== 0) {
      throw new RangeError(`Halfway ring requires an even length >= 2, got ${length}`);
    }
    return length / 2;
  },
});

function inspectDigit(digits: readonly number[], index: number, offset: number): DigitMatch | null {
  const partnerIndex = (index + offset) % digits.length;
  const digit = digits[index]!;
  return digit === digits[partnerIndex]! ? Object.freeze({ index, partnerIndex, digit }) : null;
}

/** Evaluates all matching ring pairs under the given offset policy. */
export function evaluateCaptcha(digits: readonly number[], policy: CaptchaOffsetPolicy): CaptchaResult {
  const offset = policy.computeOffset(digits.length);
  const matches: DigitMatch[] = [];
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    const match = inspectDigit(digits, i, offset);
    if (match !== null) {
      matches.push(match);
      sum += match.digit;
    }
  }
  return Object.freeze({ sum, offset, matches: Object.freeze(matches) });
}

function buildTraceFrame(
  step: number,
  digits: readonly number[],
  mode: CaptchaMode,
  offset: number,
  matches: readonly DigitMatch[],
  runningSum: number,
): CaptchaTraceFrame {
  const totalSteps = digits.length;
  const activeIndex = step === 0 ? null : step - 1;
  const activePartnerIndex = activeIndex === null ? null : (activeIndex + offset) % totalSteps;
  const activeMatched = activeIndex !== null && digits[activeIndex]! === digits[activePartnerIndex!]!;
  const summary =
    activeIndex === null
      ? `Initial ring (0/${totalSteps} inspected)`
      : `[${step}/${totalSteps}] idx ${activeIndex} vs ${activePartnerIndex}: ${
          activeMatched ? `matched +${digits[activeIndex]!}` : 'skipped'
        } (sum ${runningSum})`;
  return Object.freeze({
    step,
    totalSteps,
    mode,
    digits,
    offset,
    inspectedCount: step,
    activeIndex,
    activePartnerIndex,
    activeMatched,
    matchesSoFar: Object.freeze(matches.slice()),
    runningSum,
    summary,
  });
}

/** Builds a bounded trace of ring inspection states sampled across steps `0..N`. */
export function traceCaptcha(
  digits: readonly number[],
  policy: CaptchaOffsetPolicy,
  maxSteps: number,
): readonly CaptchaTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const offset = policy.computeOffset(digits.length);
  const sampled = sampleTraceIndices(digits.length + 1, limit);
  const frames: CaptchaTraceFrame[] = [];
  const matches: DigitMatch[] = [];
  let runningSum = 0;
  let inspected = 0;

  for (const targetStep of sampled) {
    while (inspected < targetStep) {
      const match = inspectDigit(digits, inspected, offset);
      if (match !== null) {
        matches.push(match);
        runningSum += match.digit;
      }
      inspected += 1;
    }
    frames.push(buildTraceFrame(targetStep, digits, policy.mode, offset, matches, runningSum));
  }
  return Object.freeze(frames);
}

/** Reusable Advent of Code 2017 Day 1 solver parameterized by ring offset policy. */
export class InverseCaptchaSolver implements Required<PuzzleSolver<readonly number[], number, CaptchaTraceFrame>> {
  private readonly policy: CaptchaOffsetPolicy;

  constructor(policy: CaptchaOffsetPolicy) {
    this.policy = policy;
  }

  get mode(): CaptchaMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly number[] { return parseDigitRing(raw); }
  solve(digits: readonly number[]): number { return evaluateCaptcha(digits, this.policy).sum; }

  trace(digits: readonly number[], options?: TraceOptions): readonly CaptchaTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return traceCaptcha(digits, this.policy, maxSteps);
  }
}
