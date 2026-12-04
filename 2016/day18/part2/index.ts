import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 18,
    part: 2,
    title: 'Like a Rogue',
    puzzleUrl: 'https://adventofcode.com/2016/day/18#part2',
    summary:
      'Evolve the Rule 90 safe-and-trap floor automaton across 400,000 rows and count the total number of safe tiles.',
    algorithmSummary:
      'Zero-churn reuse of TrapFloorSolver(400_000) using packed Uint32Array word shifts, cross-word carry XOR, and SWAR popcount32.',
    complexity: 'O(R * ceil(W / 32)) time and O(ceil(W / 32)) space for R = 400,000 rows of width W',
  },
  exampleInput: '.^^.^.^^^^',
  exampleAnswer: '1935478',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
