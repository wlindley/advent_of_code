import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import type { WaypointColor } from './colors';
import type { WaypointProgram } from './program';
import type { WaypointTrack } from './track';

export const DEFAULT_MAX_TRACE_STEPS = 120;

export interface StepTransition {
  readonly nextPosition: bigint;
  readonly distance: number;
}

export interface MotionRule {
  readonly step: (position: bigint, target: WaypointColor, track: WaypointTrack) => StepTransition;
}

/** Moves the robot strictly forward to the next waypoint matching the target color. */
export class ForwardNextColorRule implements MotionRule {
  step(position: bigint, target: WaypointColor, track: WaypointTrack): StepTransition {
    const distance = track.forwardDistanceFrom(position, target);
    return Object.freeze({ nextPosition: position + BigInt(distance), distance });
  }
}

export const FORWARD_NEXT_COLOR_RULE: MotionRule = Object.freeze(new ForwardNextColorRule());

export interface RobotTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly instruction: WaypointColor | null;
  readonly fromPosition: bigint;
  readonly toPosition: bigint;
  readonly stepDistance: number;
  readonly totalDistance: bigint;
  readonly currentColor: WaypointColor;
}

/** Runs `program` from position `0n` under `rule` and returns total traveled distance. */
export function simulateRobot(
  program: WaypointProgram,
  track: WaypointTrack,
  rule: MotionRule,
): bigint {
  let position = 0n;
  let totalDistance = 0n;
  for (const target of program.instructions) {
    const transition = rule.step(position, target, track);
    position = transition.nextPosition;
    totalDistance += BigInt(transition.distance);
  }
  return totalDistance;
}

function buildInitialFrame(totalSteps: number, track: WaypointTrack): RobotTraceFrame {
  return Object.freeze({
    step: 0,
    totalSteps,
    instruction: null,
    fromPosition: 0n,
    toPosition: 0n,
    stepDistance: 0,
    totalDistance: 0n,
    currentColor: track.colorAt(0n),
  });
}

function buildStepFrame(
  step: number,
  totalSteps: number,
  instruction: WaypointColor,
  fromPosition: bigint,
  transition: StepTransition,
  totalDistance: bigint,
  track: WaypointTrack,
): RobotTraceFrame {
  return Object.freeze({
    step,
    totalSteps,
    instruction,
    fromPosition,
    toPosition: transition.nextPosition,
    stepDistance: transition.distance,
    totalDistance,
    currentColor: track.colorAt(transition.nextPosition),
  });
}

/** Simulates `program` and captures a uniformly bounded sequence of `RobotTraceFrame` snapshots. */
export function traceRobot(
  program: WaypointProgram,
  track: WaypointTrack,
  rule: MotionRule,
  maxSteps: number | undefined,
): readonly RobotTraceFrame[] {
  const sampleSteps = sampleTraceIndices(program.length + 1, validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS));
  const frames: RobotTraceFrame[] = [];
  let sampleCursor = sampleSteps[0] === 0 ? 1 : 0;
  if (sampleCursor === 1) frames.push(buildInitialFrame(program.length, track));

  let position = 0n;
  let totalDistance = 0n;
  for (let step = 1; step <= program.length; step += 1) {
    const target = program.instructions[step - 1]!;
    const transition = rule.step(position, target, track);
    totalDistance += BigInt(transition.distance);
    if (sampleSteps[sampleCursor] === step) {
      frames.push(buildStepFrame(step, program.length, target, position, transition, totalDistance, track));
      sampleCursor += 1;
    }
    position = transition.nextPosition;
  }
  return Object.freeze(frames);
}
