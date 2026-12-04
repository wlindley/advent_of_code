import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 19,
    part: 2,
    title: 'Medicine for Rudolph',
    puzzleUrl: 'https://adventofcode.com/2015/day/19#part2',
    summary:
      'Find the fewest replacement steps required to synthesize the target medicine molecule starting from a single electron (e).',
    algorithmSummary:
      'Right-binarize the CFG with suffix interning, run exact sparse weighted CYK DP with cycle-safe unit closure, and reconstruct a forward derivation from e.',
    complexity: 'O(N^3 * |G|) worst-case (sparse active-split ~O(N * K_bal) typical), O(N^2 * S) space',
  },
  exampleInput: ['e => H', 'e => O', 'H => HO', 'H => OH', 'O => HH', '', 'HOHOHO'].join('\n'),
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
