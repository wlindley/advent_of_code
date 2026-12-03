import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = 'depth: 510\ntarget: 10,10';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 22,
    part: 1,
    title: 'Mode Maze',
    puzzleUrl: 'https://adventofcode.com/2018/day/22',
    summary:
      'Evaluate cave geological indices, erosion levels mod 20183, and region types across the target bounding rectangle to compute total risk.',
    algorithmSummary:
      'Row-major dynamic programming into Uint16Array/Uint8Array buffers inside an immutable CaveRegionGrid using exact modular arithmetic.',
    complexity: 'O(targetX * targetY) time and space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '114',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
