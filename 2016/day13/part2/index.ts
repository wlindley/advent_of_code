import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 13,
    part: 2,
    title: 'A Maze of Twisty Little Cubicles',
    puzzleUrl: 'https://adventofcode.com/2016/day/13',
    summary:
      'Count how many distinct open cubicle coordinates (including (1, 1)) can be reached in at most 50 orthogonal steps.',
    algorithmSummary:
      'Evaluates wall parity via popcount32 and runs depth-bounded 50-step wave BFS using CubicleMazeSolver(createReachableWithinPolicy(50)).',
    complexity: 'O(V) BFS over open cells reachable within 50 steps',
  },
  exampleInput: '10',
  exampleAnswer: '151',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
