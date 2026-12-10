import type { PuzzleSolver } from '../../../../shared/core';
import {
  IceExpanseSolver,
  INDIVIDUAL_ROUTING_POLICY,
  type ExpanseTraceStep,
  type IceExpanse,
} from '../../shared';

/** Solver for 2026 Day 10 Part 1: minimum individual robot instructions multiplied across regions. */
export const solver: PuzzleSolver<IceExpanse, bigint, ExpanseTraceStep> =
  new IceExpanseSolver(INDIVIDUAL_ROUTING_POLICY);
