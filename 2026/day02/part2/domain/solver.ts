import type { PuzzleSolver, TraceOptions } from '../../../../shared/core';
import {
  CANONICAL_RAINBOW_TRACK,
  FORWARD_NEXT_COLOR_RULE,
  simulateRobot,
  traceRobot,
  WaypointProgram,
  type RobotTraceFrame,
} from '../../shared';
import { rearrangeFarthestFirst } from './rearrange';

/** Solver for 2026 Day 2 Part 2: greedily rearrange instructions to maximize each forward step. */
export const solver: PuzzleSolver<WaypointProgram, bigint, RobotTraceFrame> = Object.freeze({
  parse(raw: string): WaypointProgram {
    return WaypointProgram.parse(raw);
  },
  solve(program: WaypointProgram): bigint {
    const rearranged = rearrangeFarthestFirst(program, CANONICAL_RAINBOW_TRACK);
    return simulateRobot(rearranged, CANONICAL_RAINBOW_TRACK, FORWARD_NEXT_COLOR_RULE);
  },
  trace(program: WaypointProgram, options?: TraceOptions): readonly RobotTraceFrame[] {
    const rearranged = rearrangeFarthestFirst(program, CANONICAL_RAINBOW_TRACK);
    return traceRobot(
      rearranged,
      CANONICAL_RAINBOW_TRACK,
      FORWARD_NEXT_COLOR_RULE,
      options?.maxSteps,
    );
  },
});
