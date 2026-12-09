import {
  computeBoardPrintTime,
  type DeducedCell, type DeductionResult, type DeductionWave,
  type MainboardDeductionPolicy, type MainboardGrid,
} from '../../shared';
import { SingleLoopState } from './singleLoopState';

function runWave(state: SingleLoopState, waveQueue: readonly number[], width: number): DeducedCell[] {
  const deduced: DeducedCell[] = [];
  for (const idx of waveQueue) {
    const tile = state.tryResolveCell(idx);
    if (tile === null) continue;
    deduced.push(Object.freeze({ index: idx, row: Math.floor(idx / width), col: idx % width, tile }));
  }
  return deduced;
}

/** Deduces a unique single-loop trace layout via O(H * W) wave propagation and chord blocking. */
export function deduceSingleLoop(board: MainboardGrid): DeductionResult {
  const state = SingleLoopState.fromMainboard(board);
  let waveQueue = state.initialUnknownIndices();
  const waves: DeductionWave[] = [];
  while (waveQueue.length > 0) {
    const deduced = runWave(state, waveQueue, board.width);
    if (deduced.length === 0) break;
    waves.push(Object.freeze({ waveIndex: waves.length + 1, cells: Object.freeze(deduced) }));
    waveQueue = state.drainNextQueue();
  }
  const tiles = state.extractCompleteTiles(board);
  return Object.freeze({
    tiles, waves: Object.freeze(waves), totalPrintTime: computeBoardPrintTime(tiles, board.width, board.height),
  });
}

/** Part 2 policy: local degree-2 propagation plus premature subloop chord blocking. */
export const SINGLE_LOOP_POLICY: MainboardDeductionPolicy = Object.freeze({
  metricLabel: 'Print Time (µs)', deduce: deduceSingleLoop,
});
