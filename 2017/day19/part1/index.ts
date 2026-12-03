import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '     |          ',
  '     |  +--+    ',
  '     A  |  C    ',
  ' F---|----E|--+ ',
  '     |  |  |  D ',
  '     +B-+  +--+ ',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 19,
    part: 1,
    title: 'A Series of Tubes',
    puzzleUrl: 'https://adventofcode.com/2017/day/19',
    summary:
      'Trace a routing packet from the unique top entry pipe through turns, crossings, and letter waypoints until the path ends.',
    algorithmSummary:
      'Whitespace-preserving ASCII grid parser + deterministic path follower in 2017/day19/shared/ using LETTERS_POLICY (with STEP_COUNT_POLICY pre-built for Part 2).',
    complexity: 'O(R * C) time and space for an R x C routing diagram',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'ABCDEF',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
