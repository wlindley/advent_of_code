import { euclideanMod, sampleTraceIndices } from '../../../shared/core';
import {
  type CalibrationTraceFrame,
  type FrequencyDrift,
  createCalibrationTraceFrame,
} from './types';

const HISTORY_WINDOW_SIZE = 48;

export interface RepeatMatch {
  readonly frequency: number;
  readonly repeatStep: number;
}

interface PrefixOffset {
  readonly idx: number;
  readonly val: number;
}

function compareByValAsc(a: PrefixOffset, b: PrefixOffset): number {
  return a.val - b.val;
}

function compareByValDesc(a: PrefixOffset, b: PrefixOffset): number {
  return b.val - a.val;
}

function computePrefixSums(deltas: readonly number[]): readonly number[] {
  const prefixes = new Array<number>(deltas.length + 1);
  prefixes[0] = 0;
  for (let i = 0; i < deltas.length; i += 1) {
    prefixes[i + 1] = prefixes[i]! + deltas[i]!;
  }
  return prefixes;
}

function findFirstCycleRepeat(prefixes: readonly number[]): RepeatMatch | null {
  const seen = new Set<number>([0]);
  for (let step = 1; step < prefixes.length; step += 1) {
    const freq = prefixes[step]!;
    if (seen.has(freq)) {
      return { frequency: freq, repeatStep: step };
    }
    seen.add(freq);
  }
  return null;
}

function groupByCongruence(
  prefixes: readonly number[],
  cycleLen: number,
  modulus: number,
): Map<number, PrefixOffset[]> {
  const buckets = new Map<number, PrefixOffset[]>();
  for (let idx = 0; idx < cycleLen; idx += 1) {
    const val = prefixes[idx]!;
    const rem = euclideanMod(val, modulus);
    const bucket = buckets.get(rem);
    const entry: PrefixOffset = { idx, val };
    if (bucket === undefined) {
      buckets.set(rem, [entry]);
    } else {
      bucket.push(entry);
    }
  }
  return buckets;
}

function findEarliestBucketRepeat(
  buckets: Map<number, PrefixOffset[]>,
  netDrift: number,
  cycleLen: number,
): RepeatMatch | null {
  const comparator = netDrift > 0 ? compareByValAsc : compareByValDesc;
  let best: RepeatMatch | null = null;
  for (const bucket of buckets.values()) {
    if (bucket.length < 2) continue;
    bucket.sort(comparator);
    for (let i = 0; i + 1 < bucket.length; i += 1) {
      const prev = bucket[i]!;
      const next = bucket[i + 1]!;
      const cycles = (next.val - prev.val) / netDrift;
      const repeatStep = cycles * cycleLen + prev.idx;
      if (best === null || repeatStep < best.repeatStep) {
        best = { frequency: next.val, repeatStep };
      }
    }
  }
  return best;
}

/** Computes the final resulting frequency after one full cycle of deltas. */
export function computeFinalFrequency(drift: FrequencyDrift): number {
  return drift.netDrift;
}

/**
 * Finds the first repeated frequency in O(N log N) time using congruence buckets
 * modulo |netDrift| without simulating multi-cycle loops.
 */
export function findFirstRepeatedFrequency(drift: FrequencyDrift): RepeatMatch {
  const prefixes = computePrefixSums(drift.deltas);
  const firstCycle = findFirstCycleRepeat(prefixes);
  if (firstCycle !== null) {
    return firstCycle;
  }
  const netDrift = prefixes[drift.length]!;
  const buckets = groupByCongruence(prefixes, drift.length, Math.abs(netDrift));
  const match = findEarliestBucketRepeat(buckets, netDrift, drift.length);
  if (match === null) {
    throw new RangeError('Frequency sequence never repeats');
  }
  return match;
}

function buildSampledHistoryFrames(
  drift: FrequencyDrift,
  prefixes: readonly number[],
  totalSteps: number,
  maxSteps: number,
  lockAtEnd: boolean,
): readonly CalibrationTraceFrame[] {
  const sampledSteps = sampleTraceIndices(totalSteps + 1, maxSteps);
  const cycleLen = drift.length;
  const netDrift = prefixes[cycleLen]!;
  const rollingHistory: number[] = [];
  const frames: CalibrationTraceFrame[] = [];

  for (let i = 0; i < sampledSteps.length; i += 1) {
    const step = sampledSteps[i]!;
    const cycle = Math.floor(step / cycleLen);
    const rem = step % cycleLen;
    const frequency = cycle * netDrift + prefixes[rem]!;
    const deltaIndex = step === 0 ? -1 : (step - 1) % cycleLen;
    const delta = deltaIndex < 0 ? 0 : drift.deltas[deltaIndex]!;
    rollingHistory.push(frequency);
    const start = Math.max(0, rollingHistory.length - HISTORY_WINDOW_SIZE);
    frames.push(
      createCalibrationTraceFrame({
        stepIndex: step,
        totalSteps,
        cycle,
        deltaIndex,
        delta,
        frequency,
        repeated: lockAtEnd && step === totalSteps,
        history: rollingHistory.slice(start),
      }),
    );
  }
  return Object.freeze(frames);
}

/** Builds a bounded trace across one complete calibration cycle (steps 0..N). */
export function traceFinalFrequency(
  drift: FrequencyDrift,
  maxSteps: number,
): readonly CalibrationTraceFrame[] {
  const prefixes = computePrefixSums(drift.deltas);
  return buildSampledHistoryFrames(drift, prefixes, drift.length, maxSteps, false);
}

/** Builds a bounded trace from step 0 to the first repeated frequency step. */
export function traceFirstRepeat(
  drift: FrequencyDrift,
  maxSteps: number,
): readonly CalibrationTraceFrame[] {
  const prefixes = computePrefixSums(drift.deltas);
  const { repeatStep } = findFirstRepeatedFrequency(drift);
  return buildSampledHistoryFrames(drift, prefixes, repeatStep, maxSteps, true);
}
