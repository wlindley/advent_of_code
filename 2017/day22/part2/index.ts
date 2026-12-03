import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = '..#\n#..\n...';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 22,
    part: 2,
    title: 'Sporifica Virus',
    puzzleUrl: 'https://adventofcode.com/2017/day/22#part2',
    summary:
      'Simulate 10,000,000 bursts of the evolved 4-state virus (Clean -> Weakened -> Infected -> Flagged -> Clean) and count bursts that cause an infection.',
    algorithmSummary:
      'Execute a monomorphic 4-state turn/transition loop (stateStep = 1) over a dynamically doubling centered Uint8Array grid in 2017/day22/shared/ with EVOLVED_VIRUS_POLICY.',
    complexity: 'O(B) time and O(S^2) space where B = 10,000,000 bursts and S is the recentered grid side',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '2511944',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
