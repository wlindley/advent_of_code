import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = ['#.#.#', '.....', '#.#.#', '.....', '#.#.#'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 3,
    part: 1,
    title: 'Foggy Forest',
    puzzleUrl: 'https://adventofcode.com/2026/day/3',
    summary:
      'Count all axis-aligned squares whose four corners are occupied by trees in a rectangular forest map.',
    algorithmSummary:
      'Index per-row tree x-coordinates, iterate horizontal top-edge pairs, and probe the two bottom corners in O(1) via a dense Uint8Array grid.',
    complexity: 'O(W * H + sum_y k_y^2) time, O(W * H) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '5',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
