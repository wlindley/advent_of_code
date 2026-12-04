import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 20,
    part: 1,
    title: 'Infinite Elves and Infinite Houses',
    puzzleUrl: 'https://adventofcode.com/2015/day/20',
    summary:
      'Find the lowest house number receiving at least the target number of presents when every elf n delivers 10n presents to every multiple of n.',
    algorithmSummary:
      'Progressive-doubling harmonic divisor-sum sieve over Uint32Array with O(sqrt(h)) record-house divisor inspection.',
    complexity: 'O(H log H) time, O(H) space, O(min(R, 120)) trace',
  },
  exampleInput: '150',
  exampleAnswer: '8',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
