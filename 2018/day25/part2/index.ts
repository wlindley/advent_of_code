import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 25,
    part: 2,
    title: 'Four-Dimensional Adventure',
    puzzleUrl: 'https://adventofcode.com/2018/day/25#part2',
    summary:
      'Advent of Code 2018 finale star: align the portal with all 49 collected stars to trigger the underflow, send hot chocolate back to Rudolph, and claim the 50th star.',
    algorithmSummary:
      'Verifies all 49 prerequisite stars via shared/core createFinaleSolver(50) and submits the AoC Day 25 finale completion trigger (level=2, answer=0), paired with an interactive 50-star canopy illumination.',
    complexity: 'O(1) verification, O(S) illumination trace',
  },
  exampleInput: '49',
  exampleAnswer: '0',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
