import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 2,
    part: 1,
    title: 'Bathroom Security',
    puzzleUrl: 'https://adventofcode.com/2016/day/2',
    summary:
      'Follow per-line U/D/L/R directional steps on a 3x3 numeric keypad starting from 5, ignoring out-of-bounds moves, to record each digit of the code.',
    algorithmSummary:
      'Parse validated UDLR lines, simulate bounded grid moves on STANDARD_KEYPAD starting at (1, 1), and append the ending key label after each line.',
    complexity: 'O(M) time and O(M) trace snapshot space for M total moves',
  },
  exampleInput: 'ULL\nRRDDD\nLURDL\nUUUUD',
  exampleAnswer: '1985',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
