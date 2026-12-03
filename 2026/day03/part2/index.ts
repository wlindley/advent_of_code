import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '..#....',
  '....#..',
  '.#....#',
  '...#...',
  '#....#.',
  '..#....',
  '....#..',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 3,
    part: 2,
    title: 'Foggy Forest',
    puzzleUrl: 'https://adventofcode.com/2026/day/3#part2',
    summary:
      'Count all four-tree lattice squares at any rotation (both grid-aligned and tilted) in a rectangular forest map.',
    algorithmSummary:
      'Iterates canonical top-most (tie-broken left-most) tree pairs (p0, p1) with dx > 0, dy >= 0 and probes the rotated 90-degree corners (x0-dy, y0+dx) and (x1-dy, y1+dx) in O(1) via a dense Uint8Array grid.',
    complexity: 'O(W * H + T^2) time for T trees, O(W * H) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
