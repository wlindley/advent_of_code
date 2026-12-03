import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_POLYMER_INPUT } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 5,
    part: 1,
    title: 'Alchemical Reduction',
    puzzleUrl: 'https://adventofcode.com/2018/day/5',
    summary:
      'Repeatedly cancel adjacent units of the same type and opposite polarity and report the remaining polymer length.',
    algorithmSummary:
      'Stream ASCII unit bytes through an O(N) stack buffer, canceling whenever top-of-stack XOR current byte equals 32.',
    complexity: 'O(N) time and O(N) space for a polymer of length N',
  },
  exampleInput: EXAMPLE_POLYMER_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
