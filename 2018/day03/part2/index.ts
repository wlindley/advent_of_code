import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_CLAIMS_INPUT, EXAMPLE_PART2_ANSWER } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 3,
    part: 2,
    title: 'No Matter How You Slice It',
    puzzleUrl: 'https://adventofcode.com/2018/day/3#part2',
    summary:
      'Find the ID of the single Elf fabric claim rectangle that does not overlap any other claim by even a single square inch.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day03/shared binding INTACT_CLAIM_POLICY: O(N + W * H) 2D difference-array coverage grid plus O(1)-per-claim 2D overlap prefix-sum query.',
    complexity: 'O(N + W * H) time and O(W * H) space',
  },
  exampleInput: EXAMPLE_CLAIMS_INPUT,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
