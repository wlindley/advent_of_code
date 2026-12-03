import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 14,
    part: 1,
    title: 'One-Time Pad',
    puzzleUrl: 'https://adventofcode.com/2016/day/14',
    summary:
      'Find the index that produces the 64th valid one-time pad key from sequential salted MD5 hashes.',
    algorithmSummary:
      'Uses zero-allocation single-block MD5 into a 1001-slot ring buffer tracking first-triple digits and per-digit quintuple window counts via OneTimePadSolver(STANDARD_PAD_POLICY, 64).',
    complexity: 'O(N) hashes over search limit N with O(1) window updates',
  },
  exampleInput: 'abc',
  exampleAnswer: '22728',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
