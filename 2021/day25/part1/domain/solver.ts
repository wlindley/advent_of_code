import type { PuzzleSolver, TraceOptions } from '../../../../shared/core';
import {
  parseSeafloorMap,
  simulateUntilDeadlock,
  traceSeafloorSimulation,
  type SeafloorMap,
  type SeafloorTraceFrame,
} from '../../shared';

/** Returns the 1-based step index on which no sea cucumber moves. */
export function solvePart1(map: SeafloorMap): number {
  return simulateUntilDeadlock(map).deadlockStep;
}

export const solver: PuzzleSolver<SeafloorMap, number, SeafloorTraceFrame> = Object.freeze({
  parse: (raw: string) => parseSeafloorMap(raw),
  solve: (input: SeafloorMap) => solvePart1(input),
  trace: (input: SeafloorMap, options?: TraceOptions) => traceSeafloorSimulation(input, options),
});
