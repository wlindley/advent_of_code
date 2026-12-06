import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '7-8',
  '6-9,8',
  '1-4,6',
  '5-7,6,2',
  '9-2,4',
  '3-1',
  '8-3',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 6,
    part: 1,
    title: 'Obscured Airfield',
    puzzleUrl: 'https://adventofcode.com/2026/day/6',
    summary:
      'Untangle an undirected orthogonal wiring manual into a square grid of airfield lights and identify the light at the exact center.',
    algorithmSummary:
      'Deterministic O(V) square-grid embedding (unfoldSquareGrid) anchoring at a degree-2 corner, tracing the top edge via degree <= 3 neighbors, completing every row by unique common-neighbor square completion, verifying all 2N(N-1) orthogonal wires, and reading cell ((N-1)/2, (N-1)/2).',
    complexity: 'O(V) time, O(V) space for V = N^2 lights',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
