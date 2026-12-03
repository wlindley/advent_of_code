import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 14,
    part: 2,
    title: 'Disk Defragmentation',
    puzzleUrl: 'https://adventofcode.com/2017/day/14#part2',
    summary:
      'Count how many orthogonally (4-way) contiguous regions of used squares exist across the 128x128 Knot Hash disk grid.',
    algorithmSummary:
      'Unpack all 128 Knot Hash rows via `knotHashBytes`, union orthogonally adjacent used squares with `shared/core` `DisjointSet`, and count distinct root components.',
    complexity: 'O(R * K + R^2 * alpha(R^2)) time for R=128 rows, O(R^2) grid and DSU space',
  },
  exampleInput: 'flqrgnkx',
  exampleAnswer: '1242',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
