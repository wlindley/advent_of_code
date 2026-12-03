import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { FarmlandVisualizer } from './viz/FarmlandVisualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 2,
    part: 2,
    title: 'Fulminating Farmland',
    puzzleUrl: 'https://adventofcode.com/2026/day/2#part2',
    summary:
      'Rearrange the robot color instructions so every move picks the remaining color causing the largest forward jump along the repeating roygbv track, and return total distance.',
    algorithmSummary:
      'Tally color instruction counts and greedily emit the remaining color maximizing forward modular distance (1..6) at each step, then simulate the rearranged program on WaypointTrack.',
    complexity: 'O(N * P) time, O(N) space for N instructions and track period P = 6',
  },
  exampleInput: 'rybryb',
  exampleAnswer: '32',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: FarmlandVisualizer,
};
