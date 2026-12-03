import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = ` 0,0,0,0
 3,0,0,0
 0,3,0,0
 0,0,3,0
 0,0,0,3
 0,0,0,6
 9,0,0,0
12,0,0,0`;

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 25,
    part: 1,
    title: 'Four-Dimensional Adventure',
    puzzleUrl: 'https://adventofcode.com/2018/day/25',
    summary:
      'Cluster 4D integer spacetime points into constellations connected by chains of pairwise Manhattan distance at most 3.',
    algorithmSummary:
      'Evaluate pairwise 4D Manhattan distances across all points, merge pairs with distance <= 3 via a union-find DisjointSet, and count surviving connected components.',
    complexity: 'O(N^2 * alpha(N)) time, O(N) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
