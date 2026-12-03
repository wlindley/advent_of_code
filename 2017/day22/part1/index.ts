import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = '..#\n#..\n...';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 22,
    part: 1,
    title: 'Sporifica Virus',
    puzzleUrl: 'https://adventofcode.com/2017/day/22',
    summary:
      'Simulate 10,000 bursts of a classic 2-state virus carrier on an unbounded grid and count bursts that cause an infection.',
    algorithmSummary:
      'Unified 4-state turn/transition loop over a dynamically doubling flat Uint8Array grid in 2017/day22/shared/ using CLASSIC_VIRUS_POLICY (and EVOLVED_VIRUS_POLICY ready for Part 2).',
    complexity: 'O(B) time and O(S^2) space where B = 10,000 bursts and S is the recentered grid side',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '5587',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
