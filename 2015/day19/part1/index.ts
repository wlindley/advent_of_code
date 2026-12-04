import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 19,
    part: 1,
    title: 'Medicine for Rudolph',
    puzzleUrl: 'https://adventofcode.com/2015/day/19',
    summary:
      'Apply each single-occurrence string replacement rule to the starting molecule and count how many distinct molecules can be produced.',
    algorithmSummary:
      'Linear substring scanning per rule with 1-char overlap advance and Set deduplication, plus uniformly sampled calibration trace frames.',
    complexity: 'O(R * N * M) time, O(U * N) space, O(min(A, 120) * N) trace',
  },
  exampleInput: ['H => HO', 'H => OH', 'O => HH', '', 'HOH'].join('\n'),
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
