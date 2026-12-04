import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 6,
    part: 1,
    title: 'Probably a Fire Hazard',
    puzzleUrl: 'https://adventofcode.com/2015/day/6',
    summary:
      'Execute rectangular turn-on, turn-off, and toggle commands across a 1000x1000 binary light grid and count how many lights end up lit.',
    algorithmSummary:
      'Parse validated coordinate rectangles into a flat Uint16Array grid, dispatch row updates via BINARY_LIGHT_POLICY, and downsample 10x10 blocks for bounded heatmap playback.',
    complexity: 'O(N * area) time, O(gridSize^2) grid memory, O(min(N + 1, 120)) trace frames',
  },
  exampleInput: [
    'turn on 0,0 through 999,999',
    'toggle 0,0 through 999,0',
    'turn off 499,499 through 500,500',
  ].join('\n'),
  exampleAnswer: '998996',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
