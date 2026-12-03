import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { AffineMap } from './affine';
import { ShuffleScript, parseShuffleScript } from './instructions';
import { DEFAULT_MAX_TRACE_STEPS, type ShufflePolicy } from './policy';

export type ShuffleTracePhase = 'initial' | 'compose' | 'exponentiate';

export interface ShuffleTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly phase: ShuffleTracePhase;
  readonly label: string;
  readonly map: AffineMap;
  readonly completedRepetitions: bigint;
  readonly bitIndex: number | null;
  readonly bitSet: boolean | null;
}

type RawShuffleFrame = Omit<ShuffleTraceFrame, 'stepIndex' | 'totalSteps'>;

function buildComposeFrames(script: ShuffleScript, policy: ShufflePolicy): RawShuffleFrame[] {
  const frames: RawShuffleFrame[] = [
    {
      phase: 'initial',
      label: 'Identity deck',
      map: AffineMap.identity(policy.deckSize),
      completedRepetitions: 0n,
      bitIndex: null,
      bitSet: null,
    },
  ];
  let acc = AffineMap.identity(policy.deckSize);
  const lastIdx = script.instructions.length - 1;
  for (let i = 0; i <= lastIdx; i += 1) {
    const instruction = script.instructions[i]!;
    acc = acc.then(instruction.toAffine(policy.deckSize));
    const completedRepetitions = policy.repetitions === 1n && i === lastIdx ? 1n : 0n;
    frames.push({
      phase: 'compose',
      label: instruction.label,
      map: acc,
      completedRepetitions,
      bitIndex: null,
      bitSet: null,
    });
  }
  return frames;
}

function appendExponentiateFrames(frames: RawShuffleFrame[], oneRound: AffineMap, repetitions: bigint): void {
  for (const step of oneRound.powSteps(repetitions)) {
    const action = step.bitSet ? 'apply' : 'skip';
    frames.push({
      phase: 'exponentiate',
      label: `Bit ${step.bitIndex}: ${action}`,
      map: step.accumulatedMap,
      completedRepetitions: step.completedRepetitions,
      bitIndex: step.bitIndex,
      bitSet: step.bitSet,
    });
  }
}

/** Policy-driven modular affine solver for AoC 2019 Day 22 (Slam Shuffle). */
export class ShuffleSolver implements PuzzleSolver<ShuffleScript, bigint, ShuffleTraceFrame> {
  readonly policy: ShufflePolicy;

  constructor(policy: ShufflePolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): ShuffleScript {
    return parseShuffleScript(raw);
  }

  solve(script: ShuffleScript): bigint {
    const singleRound = script.compose(this.policy.deckSize);
    const finalMap = singleRound.pow(this.policy.repetitions);
    return this.policy.evaluate(finalMap);
  }

  trace(script: ShuffleScript, options?: TraceOptions): readonly ShuffleTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const rawFrames = buildComposeFrames(script, this.policy);
    if (this.policy.repetitions > 1n) {
      const oneRound = rawFrames[rawFrames.length - 1]!.map;
      appendExponentiateFrames(rawFrames, oneRound, this.policy.repetitions);
    }
    const indices = sampleTraceIndices(rawFrames.length, maxSteps);
    const totalSteps = indices.length;
    return Object.freeze(
      indices.map((rawIndex, stepIndex) =>
        Object.freeze({
          ...rawFrames[rawIndex]!,
          stepIndex,
          totalSteps,
        }),
      ),
    );
  }
}
