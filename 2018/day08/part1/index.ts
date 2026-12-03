import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_LICENSE_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 8,
    part: 1,
    title: 'Memory Maneuver',
    puzzleUrl: 'https://adventofcode.com/2018/day/8',
    summary:
      'Decode the flat license number sequence into a rooted tree and sum all node metadata entries.',
    algorithmSummary:
      'Parse tokens iteratively with an explicit frame stack and accumulate metadata across an iterative post-order pass.',
    complexity: 'O(T) time and O(T) space for T license tokens (O(N) tree nodes)',
  },
  exampleInput: EXAMPLE_LICENSE_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
