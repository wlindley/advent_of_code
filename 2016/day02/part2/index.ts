import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 2,
    part: 2,
    title: 'Bathroom Security',
    puzzleUrl: 'https://adventofcode.com/2016/day/2#part2',
    summary:
      'Follow per-line U/D/L/R directional steps on the 5x5 diamond keypad (1..9, A..D) starting from 5, ignoring blocked moves, to record the bathroom code.',
    algorithmSummary:
      'Reuse the validated UDLR keypad walker in 2016/day02/shared/ with DIAMOND_KEYPAD starting at (2, 0), appending the resting button label after each line.',
    complexity: 'O(M) time and O(M) trace snapshot space for M total moves',
  },
  exampleInput: 'ULL\nRRDDD\nLURDL\nUUUUD',
  exampleAnswer: '5DB3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
