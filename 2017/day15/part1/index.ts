import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 15,
    part: 1,
    title: 'Dueling Generators',
    puzzleUrl: 'https://adventofcode.com/2017/day/15',
    summary:
      'Advance two Lehmer LCG generators (mod 2^31 - 1) for 40,000,000 pairs and count how often their lowest 16 bits match.',
    algorithmSummary:
      'Step Generator A (factor 16807) and Generator B (factor 48271) with branchless Mersenne bit-folding and compare `(a ^ b) & 0xffff`.',
    complexity: 'O(N) time for N=40,000,000 pairs, O(1) space',
  },
  exampleInput: 'Generator A starts with 65\nGenerator B starts with 8921',
  exampleAnswer: '588',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
