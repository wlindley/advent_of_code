import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 15,
    part: 2,
    title: 'Dueling Generators',
    puzzleUrl: 'https://adventofcode.com/2017/day/15#part2',
    summary:
      'Filter Generator A to multiples of 4 and Generator B to multiples of 8, then count how many of the first 5,000,000 accepted pairs match in their lowest 16 bits.',
    algorithmSummary:
      'Advance each Lehmer LCG independently with branchless Mersenne bit-folding until `(a & 3) === 0` and `(b & 7) === 0`, then compare `(a ^ b) & 0xffff` over 5,000,000 pairs.',
    complexity: 'O(N) expected time (~40M generator steps for N=5,000,000 filtered pairs), O(1) space',
  },
  exampleInput: 'Generator A starts with 65\nGenerator B starts with 8921',
  exampleAnswer: '309',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
