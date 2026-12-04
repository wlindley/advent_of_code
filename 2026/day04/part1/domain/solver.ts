import type { PuzzleSolver } from '../../../../shared/core';
import { BarcodePeriodSolver, type BarcodeTraceStep } from '../../shared';

/** Solver for 2026 Day 4 Part 1: sum minimum barcode periods. */
export const solver: PuzzleSolver<string, string, BarcodeTraceStep> = new BarcodePeriodSolver();
