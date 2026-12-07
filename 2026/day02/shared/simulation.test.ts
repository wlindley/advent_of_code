import { describe, expect, it } from 'vitest';
import type { WaypointColor } from './colors';
import { WaypointProgram } from './program';
import {
  DEFAULT_MAX_TRACE_STEPS,
  simulateRobot,
  traceRobot,
  type MotionRule,
} from './simulation';
import { CANONICAL_RAINBOW_TRACK, type WaypointTrack } from './track';

const stepForwardOneRule: MotionRule = Object.freeze({
  step(position: bigint, target: WaypointColor, track: WaypointTrack) {
    const distance = track.forwardDistanceFrom(position, target);
    return Object.freeze({
      nextPosition: position + BigInt(distance),
      distance,
    });
  },
});

describe('robot simulation and trace', () => {
  it('simulates a program with the supplied MotionRule and Track', () => {
    const program = WaypointProgram.parse('obbvb');
    expect(simulateRobot(program, CANONICAL_RAINBOW_TRACK, stepForwardOneRule)).toBe(16n);
  });

  it('captures full frozen RobotTraceFrame sequence when within maxSteps', () => {
    const program = WaypointProgram.parse('obb');
    const frames = traceRobot(program, CANONICAL_RAINBOW_TRACK, stepForwardOneRule, undefined);

    expect(DEFAULT_MAX_TRACE_STEPS).toBe(120);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(frames).toHaveLength(4);
    expect(Object.isFrozen(frames[0])).toBe(true);
    expect(frames[0]).toEqual({
      step: 0,
      totalSteps: 3,
      instruction: null,
      fromPosition: 0n,
      toPosition: 0n,
      stepDistance: 0,
      totalDistance: 0n,
      currentColor: 'r',
    });
    expect(frames[1]).toEqual({
      step: 1,
      totalSteps: 3,
      instruction: 'o',
      fromPosition: 0n,
      toPosition: 1n,
      stepDistance: 1,
      totalDistance: 1n,
      currentColor: 'o',
    });
    expect(frames[3]).toEqual({
      step: 3,
      totalSteps: 3,
      instruction: 'b',
      fromPosition: 4n,
      toPosition: 10n,
      stepDistance: 6,
      totalDistance: 10n,
      currentColor: 'b',
    });
  });

  it('downsamples frames while preserving endpoints and handles maxSteps = 1', () => {
    const program = WaypointProgram.parse('roygbv');
    const sampled = traceRobot(program, CANONICAL_RAINBOW_TRACK, stepForwardOneRule, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[3]!.step).toBe(6);
    expect(sampled[3]!.totalDistance).toBe(11n);

    const finalOnly = traceRobot(program, CANONICAL_RAINBOW_TRACK, stepForwardOneRule, 1);
    expect(finalOnly).toHaveLength(1);
    expect(finalOnly[0]!.step).toBe(6);
    expect(finalOnly[0]!.totalDistance).toBe(11n);
  });

  it('rejects non-positive or non-integer maxSteps', () => {
    const program = WaypointProgram.parse('o');
    expect(() =>
      traceRobot(program, CANONICAL_RAINBOW_TRACK, stepForwardOneRule, 0),
    ).toThrow(RangeError);
    expect(() =>
      traceRobot(program, CANONICAL_RAINBOW_TRACK, stepForwardOneRule, 2.5),
    ).toThrow(RangeError);
  });
});
