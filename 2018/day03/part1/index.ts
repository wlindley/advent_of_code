import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_CLAIMS_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 3,
    part: 1,
    title: 'No Matter How You Slice It',
    puzzleUrl: 'https://adventofcode.com/2018/day/3',
    summary:
      'Count how many square inches of fabric lie inside two or more rectangular elf claims.',
    algorithmSummary:
      'Parse claims into an immutable FabricPlan, accumulate rectangle coverage in O(N + W * H) via a 2D difference array, and count cells with coverage >= 2.',
    complexity: 'O(N + W * H) time and O(W * H) space for N claims across a W x H sheet',
  },
  exampleInput: EXAMPLE_CLAIMS_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
