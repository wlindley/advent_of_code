import type { PuzzleSolver } from '../../../../shared/core';
import { WeatherMachineSolver, type GridCoordinate, type WeatherCodeTraceFrame } from '../../shared';

export const solver: Required<PuzzleSolver<GridCoordinate, string, WeatherCodeTraceFrame>> =
  new WeatherMachineSolver();
