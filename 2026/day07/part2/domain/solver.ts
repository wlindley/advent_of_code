import type { PuzzleSolver } from '../../../../shared/core';
import { LocationSolver, type LocationManual, type LocationTraceStep } from '../../shared';
import { X_LOCATION_POLICY } from './policy';

/** Solver for 2026 Day 7 Part 2: solve the coupled linear constraint component for `X`. */
export const solver: PuzzleSolver<LocationManual, string, LocationTraceStep> =
  new LocationSolver(X_LOCATION_POLICY);
