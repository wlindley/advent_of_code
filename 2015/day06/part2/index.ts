import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 6,
    part: 2,
    title: 'Probably a Fire Hazard',
    puzzleUrl: 'https://adventofcode.com/2015/day/6#part2',
    summary:
      'Execute rectangular brightness adjustments (+1 for turn on, -1 clamped at 0 for turn off, +2 for toggle) across a 1000x1000 light grid and compute total brightness.',
    algorithmSummary:
      'Zero-churn reuse of LightGridSolver with BRIGHTNESS_LIGHT_POLICY on a flat Uint16Array grid and 10x10 downsampled heatmap playback.',
    complexity: 'O(N * area) time, O(gridSize^2) grid memory, O(min(N + 1, 120)) trace frames',
  },
  exampleInput: [
    'turn on 0,0 through 0,0',
    'toggle 0,0 through 999,999',
  ].join('\n'),
  exampleAnswer: '2000001',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
