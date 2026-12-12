import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 12,
    part: 2,
    title: 'Unfathomable Workshop',
    puzzleUrl: 'https://adventofcode.com/2026/day/12#part2',
    summary:
      'Advent of Code 2026 finale star: once all 23 prior stars across Days 1–12 are collected, deliver the collected supplies to claim the 24th and final star.',
    algorithmSummary:
      'Delegates directly to shared/core createFinaleSolver(24) and shared/viz FinaleCanopyVisualizer to verify all 23 prerequisite stars, emit bounded 24-star illumination frames, and trigger completion (0), verified live on adventofcode.com.',
    complexity: 'O(1) verification, O(S) illumination trace',
  },
  exampleInput: '23',
  exampleAnswer: '0',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
