import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseElevatorInstructions } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ElevatorFrame,
  type ElevatorInput,
  type ElevatorInstruction,
  type ElevatorMode,
  type ElevatorPolicy,
} from './types';

export { DEFAULT_MAX_TRACE_STEPS };

interface StepSnapshot {
  readonly position: number;
  readonly instruction: ElevatorInstruction | null;
  readonly floor: number;
  readonly minFloor: number;
  readonly maxFloor: number;
  readonly firstBasementPosition: number | null;
}

function stepDelta(ch: string): number {
  return ch === '(' ? 1 : -1;
}

function evaluateFinalFloor(instructions: string): number {
  let floor = 0;
  for (let i = 0; i < instructions.length; i += 1) {
    floor += stepDelta(instructions[i]!);
  }
  return floor;
}

function evaluateFirstBasement(instructions: string): number {
  let floor = 0;
  for (let i = 0; i < instructions.length; i += 1) {
    floor += stepDelta(instructions[i]!);
    if (floor === -1) {
      return i + 1;
    }
  }
  throw new RangeError('Santa never reaches the basement');
}

function collectSteps(instructions: string, mode: ElevatorMode): readonly StepSnapshot[] {
  const steps: StepSnapshot[] = [
    { position: 0, instruction: null, floor: 0, minFloor: 0, maxFloor: 0, firstBasementPosition: null },
  ];
  let floor = 0;
  let minFloor = 0;
  let maxFloor = 0;
  let firstBasementPosition: number | null = null;
  for (let i = 0; i < instructions.length; i += 1) {
    const instruction = instructions[i] as ElevatorInstruction;
    floor += stepDelta(instruction);
    if (floor < minFloor) minFloor = floor;
    if (floor > maxFloor) maxFloor = floor;
    if (firstBasementPosition === null && floor === -1) {
      firstBasementPosition = i + 1;
    }
    steps.push({ position: i + 1, instruction, floor, minFloor, maxFloor, firstBasementPosition });
    if (mode === 'first-basement' && floor === -1) {
      return steps;
    }
  }
  if (mode === 'first-basement') {
    throw new RangeError('Santa never reaches the basement');
  }
  return steps;
}

function sampleRecentFloors(allFloors: readonly number[], endPos: number): readonly number[] {
  const indices = sampleTraceIndices(endPos + 1, DEFAULT_MAX_TRACE_STEPS);
  const recent: number[] = [];
  for (let i = 0; i < indices.length; i += 1) {
    recent.push(allFloors[indices[i]!]!);
  }
  return Object.freeze(recent);
}

function buildTraceFrames(
  steps: readonly StepSnapshot[],
  maxSteps: number,
): readonly ElevatorFrame[] {
  const totalSteps = steps.length - 1;
  const sampled = sampleTraceIndices(steps.length, maxSteps);
  const allFloors: number[] = [];
  for (let i = 0; i < steps.length; i += 1) {
    allFloors.push(steps[i]!.floor);
  }
  const frames: ElevatorFrame[] = [];
  for (let k = 0; k < sampled.length; k += 1) {
    const snap = steps[sampled[k]!]!;
    frames.push(Object.freeze({
      stepIndex: k,
      position: snap.position,
      totalSteps,
      instruction: snap.instruction,
      floor: snap.floor,
      minFloor: snap.minFloor,
      maxFloor: snap.maxFloor,
      firstBasementPosition: snap.firstBasementPosition,
      recentFloors: sampleRecentFloors(allFloors, snap.position),
    }));
  }
  return Object.freeze(frames);
}

export const FINAL_FLOOR_POLICY: ElevatorPolicy = Object.freeze({
  mode: 'final-floor',
  label: 'Final Floor',
  evaluate: evaluateFinalFloor,
});

export const FIRST_BASEMENT_POLICY: ElevatorPolicy = Object.freeze({
  mode: 'first-basement',
  label: 'First Basement',
  evaluate: evaluateFirstBasement,
});

/** Reusable Advent of Code 2015 Day 1 solver parameterized by evaluation policy. */
export class ElevatorSolver implements Required<PuzzleSolver<ElevatorInput, string, ElevatorFrame>> {
  private readonly policy: ElevatorPolicy;

  constructor(policy: ElevatorPolicy) {
    this.policy = policy;
  }

  get mode(): ElevatorMode {
    return this.policy.mode;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): ElevatorInput {
    return parseElevatorInstructions(raw);
  }

  solve(input: ElevatorInput): string {
    return String(this.policy.evaluate(input.instructions));
  }

  trace(input: ElevatorInput, options?: TraceOptions): readonly ElevatorFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return buildTraceFrames(collectSteps(input.instructions, this.policy.mode), limit);
  }
}
