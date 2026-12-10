import type { PuzzleSolver } from '../../../../shared/core';
import { IceExpanseSolver, type ExpanseTraceStep, type IceExpanse } from '../../shared';
import { BROADCAST_ROUTING_POLICY } from './broadcast';

/** Solver for 2026 Day 10 Part 2: minimum simultaneous broadcast instructions multiplied across regions. */
export const solver: PuzzleSolver<IceExpanse, bigint, ExpanseTraceStep> =
  new IceExpanseSolver(BROADCAST_ROUTING_POLICY);
