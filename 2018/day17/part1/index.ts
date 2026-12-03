import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'x=495, y=2..7',
  'y=7, x=495..501',
  'x=501, y=3..7',
  'x=498, y=2..4',
  'x=506, y=1..2',
  'x=498, y=10..13',
  'x=504, y=10..13',
  'y=13, x=498..504',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 17,
    part: 1,
    title: 'Reservoir Research',
    puzzleUrl: 'https://adventofcode.com/2018/day/17',
    summary:
      'Simulate downward percolation and horizontal basin filling from a ground spring and count all reachable sand tiles between the shallowest and deepest clay veins.',
    algorithmSummary:
      'Iterative stack-based pour simulation over a flat Uint8Array cross-section grid with bounded row spread-and-rise and two-pass sampled trace capture.',
    complexity: 'O(W * H) grid allocation and simulation across scanned cross-section bounds',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '57',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
