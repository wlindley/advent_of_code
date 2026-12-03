import type { PuzzleSolver, TraceOptions } from '../../../../shared/core';
import {
  CANONICAL_RAINBOW_TRACK,
  simulateRobot,
  traceRobot,
  WaypointProgram,
  type RobotTraceFrame,
} from '../../shared';
import { FORWARD_NEXT_COLOR_RULE } from './forwardRule';

/** Solver for 2026 Day 2 Part 1: total forward distance across rainbow waypoint posts. */
export const solver: PuzzleSolver<WaypointProgram, bigint, RobotTraceFrame> = Object.freeze({
  parse(raw: string): WaypointProgram {
    return WaypointProgram.parse(raw);
  },
  solve(program: WaypointProgram): bigint {
    return simulateRobot(program, CANONICAL_RAINBOW_TRACK, FORWARD_NEXT_COLOR_RULE);
  },
  trace(program: WaypointProgram, options?: TraceOptions): readonly RobotTraceFrame[] {
    return traceRobot(
      program,
      CANONICAL_RAINBOW_TRACK,
      FORWARD_NEXT_COLOR_RULE,
      options?.maxSteps,
    );
  },
});
