import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 13,
    part: 1,
    title: 'A Maze of Twisty Little Cubicles',
    puzzleUrl: 'https://adventofcode.com/2016/day/13',
    summary:
      'Find the fewest steps from (1, 1) to (31, 39) through a procedurally generated cubicle maze.',
    algorithmSummary:
      'Evaluates wall parity via popcount32 and runs wave-by-wave 4-directional BFS with parent-pointer path reconstruction using CubicleMazeSolver(createShortestPathPolicy(31, 39, 50_000)).',
    complexity: 'O(V) BFS over visited open cells V (bounded by maxVisited = 50,000)',
  },
  exampleInput: '31',
  exampleAnswer: '74',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
