import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 20,
    part: 2,
    title: 'Infinite Elves and Infinite Houses',
    puzzleUrl: 'https://adventofcode.com/2015/day/20#part2',
    summary:
      'Find the lowest house number receiving at least the target presents when each elf delivers 11n presents to at most 50 houses.',
    algorithmSummary:
      'Reuse the progressive-doubling Uint32Array sieve bound to LIMITED_50_DELIVERY_POLICY (11x multiplier, capped at 50 multiples per elf).',
    complexity: 'O(H) time (at most 50 updates per elf), O(H) space, O(min(R, 120)) trace',
  },
  exampleInput: '2000',
  exampleAnswer: '72',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
