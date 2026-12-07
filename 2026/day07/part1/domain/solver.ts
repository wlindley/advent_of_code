import type { PuzzleSolver } from '../../../../shared/core';
import {
  LocationSolver,
  SHOVEL_LOCATION_POLICY,
  type LocationManual,
  type LocationTraceStep,
} from '../../shared';

/** Solver for 2026 Day 7 Part 1: trace backward dependencies to locate SHOVEL coordinates. */
export const solver: PuzzleSolver<LocationManual, string, LocationTraceStep> =
  new LocationSolver(SHOVEL_LOCATION_POLICY);
