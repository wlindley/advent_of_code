import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'Seed: abcde',
  'Password start: 60',
  'Password length: 8',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 8,
    part: 1,
    title: 'Word Pass',
    puzzleUrl: 'https://adventofcode.com/2026/day/8',
    summary:
      'Extend a seed letter sequence by copying and reversing N characters from index N at each step N, and read the requested password substring.',
    algorithmSummary:
      'Closed-form O(log log p) BigInt backward index tracing (ReverseSliceRule using shared/core bigintIsqrt) in 2026/day08/shared/ mapping every target position back to its seed index without materializing the extended string.',
    complexity: 'O(K * log log(start + K)) time and space for password length K',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'dceacbed',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
