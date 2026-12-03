import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  ALPHABET_SIZE,
  DEFAULT_MAX_TRACE_STEPS,
  LOWER_A_CODE,
  POLARITY_XOR,
  PolymerChain,
  TAIL_PREVIEW_LIMIT,
  type PolymerOptimizationResult,
  type PolymerTraceFrame,
  type UnitRemovalTrial,
} from './types';

/** Reduces polymer bytes in O(N) time while optionally skipping one case-insensitive unit code. */
export function reactPolymerBytes(bytes: Uint8Array, skipLowerCode: number): Uint8Array {
  const stack = new Uint8Array(bytes.length);
  let top = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i]!;
    if ((byte | POLARITY_XOR) === skipLowerCode) {
      continue;
    }
    if (top > 0 && (stack[top - 1]! ^ byte) === POLARITY_XOR) {
      top -= 1;
    } else {
      stack[top] = byte;
      top += 1;
    }
  }
  return stack.slice(0, top);
}

/** Fully reacts a `PolymerChain` by canceling adjacent opposite-polarity pairs. */
export function reactPolymer(chain: PolymerChain): PolymerChain {
  return new PolymerChain(reactPolymerBytes(chain.copyBytes(), 0));
}

/** Evaluates stripping each unit type `a..z` and returns the shortest resulting polymer length. */
export function findShortestPolymerAfterRemoval(chain: PolymerChain): PolymerOptimizationResult {
  // Removing one unit type commutes with prior adjacent cancellations, so reducing once is exact.
  const base = reactPolymerBytes(chain.copyBytes(), 0);
  const trials: UnitRemovalTrial[] = [];
  let bestUnitType = 'a';
  let bestLength = Number.POSITIVE_INFINITY;

  for (let i = 0; i < ALPHABET_SIZE; i += 1) {
    const lowerCode = LOWER_A_CODE + i;
    const unitType = String.fromCharCode(lowerCode);
    const reactedLength = reactPolymerBytes(base, lowerCode).length;
    trials.push(Object.freeze({ unitType, reactedLength }));
    if (reactedLength < bestLength) {
      bestLength = reactedLength;
      bestUnitType = unitType;
    }
  }

  return Object.freeze({
    bestUnitType,
    bestLength,
    trials: Object.freeze(trials),
  });
}

function buildTailPreview(stack: Uint8Array, top: number): string {
  const start = Math.max(0, top - TAIL_PREVIEW_LIMIT);
  let out = '';
  for (let i = start; i < top; i += 1) {
    out += String.fromCharCode(stack[i]!);
  }
  return out;
}

function buildReactFrame(
  stepIndex: number,
  scannedUnits: number,
  totalUnits: number,
  stack: Uint8Array,
  top: number,
  reactionCount: number,
): PolymerTraceFrame {
  return Object.freeze({
    stepIndex,
    mode: 'react',
    scannedUnits,
    totalUnits,
    stackLength: top,
    reactionCount,
    tailPreview: buildTailPreview(stack, top),
    trials: Object.freeze([]),
    bestUnitType: null,
    bestLength: null,
  });
}

/** Samples bounded checkpoints during a Part 1 linear stack reduction. */
export function tracePolymerReaction(chain: PolymerChain, maxSteps: number): readonly PolymerTraceFrame[] {
  const checkpoints = sampleTraceIndices(chain.length + 1, validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS));
  const bytes = chain.copyBytes();
  const stack = new Uint8Array(bytes.length);
  const frames: PolymerTraceFrame[] = [];
  let top = 0;
  let reactions = 0;
  let cpIndex = 0;
  if (checkpoints[0] === 0) {
    frames.push(buildReactFrame(0, 0, bytes.length, stack, 0, 0));
    cpIndex = 1;
  }
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i]!;
    if (top > 0 && (stack[top - 1]! ^ byte) === POLARITY_XOR) {
      top -= 1;
      reactions += 1;
    } else {
      stack[top++] = byte;
    }
    if (checkpoints[cpIndex] === i + 1) {
      frames.push(buildReactFrame(cpIndex, i + 1, bytes.length, stack, top, reactions));
      cpIndex += 1;
    }
  }
  return Object.freeze(frames);
}

function pickBestTrial(trials: readonly UnitRemovalTrial[]): {
  readonly bestUnitType: string | null;
  readonly bestLength: number | null;
} {
  if (trials.length === 0) {
    return { bestUnitType: null, bestLength: null };
  }
  let best = trials[0]!;
  for (let i = 1; i < trials.length; i += 1) {
    const candidate = trials[i]!;
    if (candidate.reactedLength < best.reactedLength) {
      best = candidate;
    }
  }
  return { bestUnitType: best.unitType, bestLength: best.reactedLength };
}

/** Samples bounded checkpoints across the 26 unit-removal optimization trials. */
export function tracePolymerOptimization(
  chain: PolymerChain,
  maxSteps: number,
): readonly PolymerTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const result = findShortestPolymerAfterRemoval(chain);
  const checkpoints = sampleTraceIndices(ALPHABET_SIZE + 1, limit);
  const frames: PolymerTraceFrame[] = [];

  for (let stepIndex = 0; stepIndex < checkpoints.length; stepIndex += 1) {
    const count = checkpoints[stepIndex]!;
    const trials = Object.freeze(result.trials.slice(0, count));
    const best = pickBestTrial(trials);
    frames.push(
      Object.freeze({
        stepIndex,
        mode: 'optimize',
        scannedUnits: count,
        totalUnits: ALPHABET_SIZE,
        stackLength: best.bestLength ?? chain.length,
        reactionCount: 0,
        tailPreview: '',
        trials,
        bestUnitType: best.bestUnitType,
        bestLength: best.bestLength,
      }),
    );
  }
  return Object.freeze(frames);
}
