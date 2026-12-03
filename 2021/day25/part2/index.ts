import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2021,
    day: 25,
    part: 2,
    title: 'Sea Cucumber',
    puzzleUrl: 'https://adventofcode.com/2021/day/25#part2',
    summary:
      'Advent of Code 2021 finale star: boost the submarine experimental antenna signal with all 49 collected stars to remotely start the sleigh and claim the 50th star.',
    algorithmSummary:
      'Verifies all 49 prerequisite stars are collected via shared/core createFinaleSolver(50) and submits the AoC Day 25 finale completion trigger (level=2, answer=0), paired with an interactive 50-star canopy illumination.',
    complexity: 'O(1) verification, O(S) illumination trace',
  },
  exampleInput: '49',
  exampleAnswer: '0',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
