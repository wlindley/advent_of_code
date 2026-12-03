import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 6,
    part: 1,
    title: 'Memory Reallocation',
    puzzleUrl: 'https://adventofcode.com/2017/day/6',
    summary:
      'Count how many block-redistribution cycles occur from the richest memory bank before a previously seen bank configuration repeats.',
    algorithmSummary:
      'Select the lowest-indexed maximum bank each cycle, distribute blocks via O(N) quotient-and-remainder arithmetic, and track serialized bank states in a Map.',
    complexity: 'O(C * N) time for C cycles across N banks and O(C * N) state history space',
  },
  exampleInput: '0 2 7 0',
  exampleAnswer: '5',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
