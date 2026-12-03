import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_ERIS_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 24,
    part: 1,
    title: 'Planet of Discord',
    puzzleUrl: 'https://adventofcode.com/2019/day/24',
    summary:
      'Simulate a 5×5 Eris bug cellular automaton minute by minute until a layout repeats, and report the biodiversity rating of that first repeated layout.',
    algorithmSummary:
      'Pack the 5×5 grid into a 25-bit integer mask (whose numeric value equals biodiversity), step cells via SWAR popcount over precomputed 4-neighbor masks, and track seen layouts in a Set.',
    complexity: 'O(T) time and O(T) space for T minutes until the first repeated 25-bit state',
  },
  exampleInput: EXAMPLE_ERIS_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
